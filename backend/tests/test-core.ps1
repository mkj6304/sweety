
$ErrorActionPreference = "Continue"

$base = "http://localhost:5000/api"
$email = "sweety.demo1@example.com"
$password = "SweetyDemo@2026"
$testDate = "2026-01-01"

$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$results = @()

function Add-Result {
    param(
        [string]$Name,
        [string]$Status,
        [string]$Details
    )

    $script:results += [PSCustomObject]@{
        Test = $Name
        Status = $Status
        Details = $Details
    }
}

function Call-Api {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Path,
        $Body = $null
    )

    try {
        $params = @{
            Uri = "$base$Path"
            Method = $Method
            WebSession = $session
            ErrorAction = "Stop"
        }

        if ($null -ne $Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
            $params.ContentType = "application/json"
        }

        $response = Invoke-RestMethod @params

        Add-Result $Name "PASS" "HTTP success; $($response.message)"

        return $response
    }
    catch {
        $statusCode = "ERROR"

        if ($_.Exception.Response) {
            $statusCode = [int]$_.Exception.Response.StatusCode
        }

        Add-Result $Name "FAIL" "HTTP $statusCode - $($_.Exception.Message)"

        return $null
    }
}

Write-Host "`n========== SWEETY CORE API TESTS ==========" -ForegroundColor Cyan

# 1. Authentication

Write-Host "`n--- AUTHENTICATION ---" -ForegroundColor Yellow

$login = Call-Api "Login" "POST" "/auth/login" @{
    email = $email
    password = $password
}

if (-not $login) {
    Write-Host "Login failed. Stopping tests." -ForegroundColor Red
    $results | Format-Table -AutoSize
    return
}

Call-Api "Get current user" "GET" "/auth/me" | Out-Null

# 2. Create glucose readings

Write-Host "`n--- GLUCOSE CRUD ---" -ForegroundColor Yellow

$slots = @(
    @{ time_slot = "MORNING"; reading_time = "07:00"; glucose_value = 110 },
    @{ time_slot = "AFTER_BREAKFAST"; reading_time = "09:00"; glucose_value = 145 },
    @{ time_slot = "AFTER_LUNCH"; reading_time = "14:00"; glucose_value = 160 },
    @{ time_slot = "AFTER_DINNER"; reading_time = "21:00"; glucose_value = 125 }
)

$created = @()

foreach ($item in $slots) {
    $body = @{
        reading_date = $testDate
        reading_time = $item.reading_time
        time_slot = $item.time_slot
        glucose_value = $item.glucose_value
    }

    $response = Call-Api "Create $($item.time_slot)" "POST" "/readings" $body

    if ($response) {
        $created += $response
    }
}

# 3. List readings

Call-Api "List readings" "GET" "/readings" | Out-Null

Call-Api "Filter readings by date" "GET" "/readings?date=$testDate" | Out-Null

# 4. Duplicate validation

Call-Api "Reject duplicate slot" "POST" "/readings" @{
    reading_date = $testDate
    reading_time = "07:30"
    time_slot = "MORNING"
    glucose_value = 130
} | Out-Null

# 5. Reading validation

Write-Host "`n--- VALIDATION ---" -ForegroundColor Yellow

$invalidCases = @(
    @{ name = "Reject zero"; body = @{ reading_date=$testDate; reading_time="08:00"; time_slot="MORNING"; glucose_value=0 } },
    @{ name = "Reject negative"; body = @{ reading_date=$testDate; reading_time="08:00"; time_slot="MORNING"; glucose_value=-10 } },
    @{ name = "Reject text"; body = @{ reading_date=$testDate; reading_time="08:00"; time_slot="MORNING"; glucose_value="abc" } },
    @{ name = "Reject missing date"; body = @{ reading_time="08:00"; time_slot="MORNING"; glucose_value=120 } },
    @{ name = "Reject missing slot"; body = @{ reading_date=$testDate; reading_time="08:00"; glucose_value=120 } },
    @{ name = "Reject missing glucose"; body = @{ reading_date=$testDate; reading_time="08:00"; time_slot="MORNING" } }
)

foreach ($case in $invalidCases) {
    $response = Call-Api $case.name "POST" "/readings" $case.body

    if ($response) {
        # An invalid request unexpectedly succeeded.
        $results[-1].Status = "FAIL"
        $results[-1].Details = "Invalid data was accepted."
    }
}

# 6. Read reports

Write-Host "`n--- REPORTS ---" -ForegroundColor Yellow

Call-Api "Daily report" "GET" "/reports?type=daily&date=$testDate" | Out-Null

Call-Api "Month-to-date report" "GET" "/reports?type=month-to-date&date=$testDate" | Out-Null

Call-Api "Previous-month report" "GET" "/reports?type=previous-month&date=$testDate" | Out-Null

# 7. Update and delete tests
# We obtain the list to identify the created test records.

Write-Host "`n--- UPDATE AND DELETE ---" -ForegroundColor Yellow

$list = Call-Api "Retrieve test readings" "GET" "/readings?date=$testDate"

function Find-Readings($obj) {
    if ($null -eq $obj) { return @() }

    if ($obj -is [System.Collections.IDictionary]) {
        foreach ($key in @("readings", "data")) {
            if ($obj.Contains($key)) {
                $found = Find-Readings $obj[$key]
                if ($found.Count -gt 0) { return $found }
            }
        }

        if ($obj.Contains("id") -and $obj.Contains("time_slot")) {
            return @($obj)
        }

        foreach ($value in $obj.Values) {
            $found = Find-Readings $value
            if ($found.Count -gt 0) { return $found }
        }
    }

    if ($obj -is [array]) {
        $found = @()
        foreach ($item in $obj) {
            $found += Find-Readings $item
        }
        return $found
    }

    return @()
}

$readings = @(Find-Readings $list)

$testLunch = $readings | Where-Object {
    $_.reading_date -eq $testDate -and $_.time_slot -eq "AFTER_LUNCH"
} | Select-Object -First 1

$testDinner = $readings | Where-Object {
    $_.reading_date -eq $testDate -and $_.time_slot -eq "AFTER_DINNER"
} | Select-Object -First 1

if ($testLunch) {
    Call-Api "Update lunch reading" "PUT" "/readings/$($testLunch.id)" @{
        reading_date = $testDate
        reading_time = "14:00"
        time_slot = "AFTER_LUNCH"
        glucose_value = 155
    } | Out-Null
}
else {
    Add-Result "Update lunch reading" "SKIP" "Could not identify reading ID in list response."
}

if ($testDinner) {
    Call-Api "Delete dinner reading" "DELETE" "/readings/$($testDinner.id)" | Out-Null
}
else {
    Add-Result "Delete dinner reading" "SKIP" "Could not identify reading ID in list response."
}

# 8. Verify final daily report

Call-Api "Final daily report" "GET" "/reports?type=daily&date=$testDate" | Out-Null

# 9. Logout

Write-Host "`n--- LOGOUT ---" -ForegroundColor Yellow

Call-Api "Logout" "POST" "/auth/logout" | Out-Null

Write-Host "`n========== TEST SUMMARY ==========" -ForegroundColor Cyan

$results | Format-Table -Wrap -AutoSize

$passed = @($results | Where-Object Status -eq "PASS").Count
$failed = @($results | Where-Object Status -eq "FAIL").Count
$skipped = @($results | Where-Object Status -eq "SKIP").Count

Write-Host "`nPassed: $passed"
Write-Host "Failed: $failed"
Write-Host "Skipped: $skipped"

Write-Host "`n========== END ==========" -ForegroundColor Cyan

