$ErrorActionPreference = "Stop"

$base = "http://localhost:5000/api"
$email = "sweety.demo1@example.com"
$password = "SweetyDemo@2026"

# Dedicated historical date, outside the seed script's rolling 120-day range.
$testDate = "2000-01-01"

$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$results = @()
$createdIds = @()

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

function Invoke-Api {
    param(
        [string]$Method,
        [string]$Path,
        $Body = $null
    )

    try {
        $params = @{
            Uri = "$script:base$Path"
            Method = $Method
            WebSession = $script:session
            ErrorAction = "Stop"
        }

        if ($null -ne $Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
            $params.ContentType = "application/json"
        }

        $response = Invoke-RestMethod @params

        return @{
            Success = $true
            StatusCode = 200
            Body = $response
            Error = $null
        }
    }
    catch {
        $statusCode = 0

        if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
            $statusCode = [int]$_.Exception.Response.StatusCode
        }

        return @{
            Success = $false
            StatusCode = $statusCode
            Body = $null
            Error = $_.Exception.Message
        }
    }
}

function Find-ReadingObject {
    param($Object)

    if ($null -eq $Object) {
        return $null
    }

    if ($Object -is [System.Collections.IDictionary]) {
        if ($Object.Contains("id") -and $Object.Contains("time_slot")) {
            return $Object
        }

        foreach ($value in $Object.Values) {
            $found = Find-ReadingObject $value
            if ($null -ne $found) {
                return $found
            }
        }
    }
    elseif ($Object -is [array]) {
        foreach ($item in $Object) {
            $found = Find-ReadingObject $item
            if ($null -ne $found) {
                return $found
            }
        }
    }
    else {
        $properties = @($Object.PSObject.Properties.Name)

        if ($properties -contains "id" -and $properties -contains "time_slot") {
            return $Object
        }

        foreach ($property in $Object.PSObject.Properties) {
            $found = Find-ReadingObject $property.Value
            if ($null -ne $found) {
                return $found
            }
        }
    }

    return $null
}

function Assert-Success {
    param(
        [string]$Name,
        $Response
    )

    if ($Response.Success) {
        Add-Result $Name "PASS" "HTTP $($Response.StatusCode)"
        return $true
    }

    Add-Result $Name "FAIL" "HTTP $($Response.StatusCode): $($Response.Error)"
    return $false
}

function Assert-Rejected {
    param(
        [string]$Name,
        $Response
    )

    if (-not $Response.Success -and $Response.StatusCode -ge 400 -and $Response.StatusCode -lt 500) {
        Add-Result $Name "PASS" "Request correctly rejected with HTTP $($Response.StatusCode)"
        return $true
    }

    if ($Response.Success) {
        Add-Result $Name "FAIL" "Invalid request was accepted."
    }
    else {
        Add-Result $Name "FAIL" "Unexpected response: HTTP $($Response.StatusCode): $($Response.Error)"
    }

    return $false
}

Write-Host "`n========== SWEETY CORE API TESTS ==========" -ForegroundColor Cyan
Write-Host "API: $base"
Write-Host "Test date: $testDate"

try {
    # 1. Login
    Write-Host "`n--- AUTHENTICATION ---" -ForegroundColor Yellow

    $login = Invoke-Api "POST" "/auth/login" @{
        email = $email
        password = $password
    }

    if (-not (Assert-Success "Login" $login)) {
        throw "Login failed. Check that the backend is running and the demo account exists."
    }

    $me = Invoke-Api "GET" "/auth/me"

    if (-not (Assert-Success "Get current user" $me)) {
        throw "Could not retrieve the authenticated user."
    }

    # 2. Create four readings
    Write-Host "`n--- GLUCOSE CRUD ---" -ForegroundColor Yellow

    $slots = @(
        @{ time_slot = "MORNING"; reading_time = "07:00"; glucose_value = 110 },
        @{ time_slot = "AFTER_BREAKFAST"; reading_time = "09:00"; glucose_value = 145 },
        @{ time_slot = "AFTER_LUNCH"; reading_time = "14:00"; glucose_value = 160 },
        @{ time_slot = "AFTER_DINNER"; reading_time = "21:00"; glucose_value = 125 }
    )

    $createdReadings = @()

    foreach ($item in $slots) {
        $body = @{
            reading_date = $testDate
            reading_time = $item.reading_time
            time_slot = $item.time_slot
            glucose_value = $item.glucose_value
        }

        $response = Invoke-Api "POST" "/readings" $body

        if (Assert-Success "Create $($item.time_slot)" $response) {
            $reading = Find-ReadingObject $response.Body

            if ($null -ne $reading) {
                $createdIds += [string]$reading.id
                $createdReadings += $reading
            }
            else {
                Add-Result "Capture ID for $($item.time_slot)" "FAIL" "Could not find the created reading ID in the response."
            }
        }
    }

    if ($createdIds.Count -lt 2) {
        throw "Not enough test readings were created. Check the API response and whether the test date already contains conflicting readings."
    }

    # 3. List and filter
    Write-Host "`n--- READING RETRIEVAL ---" -ForegroundColor Yellow

    $list = Invoke-Api "GET" "/readings"
    Assert-Success "List readings" $list | Out-Null

    $filtered = Invoke-Api "GET" "/readings?date=$testDate"
    Assert-Success "Filter readings by date" $filtered | Out-Null

    # 4. Duplicate slot must be rejected
    Write-Host "`n--- VALIDATION ---" -ForegroundColor Yellow

    $duplicate = Invoke-Api "POST" "/readings" @{
        reading_date = $testDate
        reading_time = "07:30"
        time_slot = "MORNING"
        glucose_value = 130
    }

    Assert-Rejected "Reject duplicate time slot" $duplicate | Out-Null

    $invalidCases = @(
        @{
            Name = "Reject zero glucose"
            Body = @{
                reading_date = $testDate
                reading_time = "08:00"
                time_slot = "MORNING"
                glucose_value = 0
            }
        },
        @{
            Name = "Reject negative glucose"
            Body = @{
                reading_date = $testDate
                reading_time = "08:00"
                time_slot = "MORNING"
                glucose_value = -10
            }
        },
        @{
            Name = "Reject non-numeric glucose"
            Body = @{
                reading_date = $testDate
                reading_time = "08:00"
                time_slot = "MORNING"
                glucose_value = "abc"
            }
        },
        @{
            Name = "Reject missing date"
            Body = @{
                reading_time = "08:00"
                time_slot = "MORNING"
                glucose_value = 120
            }
        },
        @{
            Name = "Reject missing time slot"
            Body = @{
                reading_date = $testDate
                reading_time = "08:00"
                glucose_value = 120
            }
        },
        @{
            Name = "Reject missing glucose value"
            Body = @{
                reading_date = $testDate
                reading_time = "08:00"
                time_slot = "MORNING"
            }
        }
    )

    foreach ($case in $invalidCases) {
        $response = Invoke-Api "POST" "/readings" $case.Body
        Assert-Rejected $case.Name $response | Out-Null
    }

    # 5. Reports
    Write-Host "`n--- REPORTS ---" -ForegroundColor Yellow

    $daily = Invoke-Api "GET" "/reports?type=daily&date=$testDate"
    Assert-Success "Daily report" $daily | Out-Null

    $monthToDate = Invoke-Api "GET" "/reports?type=month-to-date&date=$testDate"
    Assert-Success "Month-to-date report" $monthToDate | Out-Null

    $previousMonth = Invoke-Api "GET" "/reports?type=previous-month&date=$testDate"
    Assert-Success "Previous-month report" $previousMonth | Out-Null

    # 6. Update one reading created by this test
    Write-Host "`n--- UPDATE AND DELETE ---" -ForegroundColor Yellow

    $updateId = $createdIds[0]

    $updateResponse = Invoke-Api "PUT" "/readings/$updateId" @{
        reading_date = $testDate
        reading_time = "07:15"
        time_slot = "MORNING"
        glucose_value = 118
    }

    Assert-Success "Update test-created reading" $updateResponse | Out-Null

    # 7. Delete another reading created by this test
    $deleteId = $createdIds[1]

    $deleteResponse = Invoke-Api "DELETE" "/readings/$deleteId"

    if (Assert-Success "Delete test-created reading" $deleteResponse) {
        $createdIds = @($createdIds | Where-Object { $_ -ne $deleteId })
    }

    # 8. Final report
    $finalReport = Invoke-Api "GET" "/reports?type=daily&date=$testDate"
    Assert-Success "Final daily report" $finalReport | Out-Null
}
catch {
    Add-Result "Test execution" "FAIL" $_.Exception.Message
}
finally {
    # Remove only readings whose IDs were returned by this script's create requests.
    foreach ($id in $createdIds) {
        $cleanup = Invoke-Api "DELETE" "/readings/$id"

        if ($cleanup.Success) {
            Add-Result "Cleanup reading $id" "PASS" "Test-created reading removed."
        }
        else {
            Add-Result "Cleanup reading $id" "WARN" "Could not remove test-created reading: $($cleanup.Error)"
        }
    }

    # Logout if a session was established.
    $logout = Invoke-Api "POST" "/auth/logout"

    if ($logout.Success) {
        Add-Result "Logout" "PASS" "Session logout succeeded."
    }
    else {
        Add-Result "Logout" "WARN" "Logout could not be confirmed."
    }
}

Write-Host "`n========== TEST SUMMARY ==========" -ForegroundColor Cyan

$results | Format-Table -Wrap -AutoSize

$passed = @($results | Where-Object Status -eq "PASS").Count
$failed = @($results | Where-Object Status -eq "FAIL").Count
$warnings = @($results | Where-Object Status -eq "WARN").Count

Write-Host "`nPassed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor Red
Write-Host "Warnings: $warnings" -ForegroundColor Yellow

Write-Host "`n========== END ==========" -ForegroundColor Cyan

if ($failed -gt 0) {
    exit 1
}

exit 0