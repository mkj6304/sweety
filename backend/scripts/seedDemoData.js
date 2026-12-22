
const bcrypt = require("bcrypt");
const pool = require("../src/config/db");

const PASSWORD = "SweetyDemo@2026";
const INDIA_OFFSET = "+05:30";

const demoUsers = [
  { name: "Demo User One", email: "sweety.demo1@example.com" },
  { name: "Demo User Two", email: "sweety.demo2@example.com" },
  { name: "Demo User Three", email: "sweety.demo3@example.com" },
  { name: "Demo User Four", email: "sweety.demo4@example.com" }
];

function dateString(daysAgo) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function indiaTimestamp(date, time) {
  return new Date(`${date}T${time}:00${INDIA_OFFSET}`);
}

function bulkInsert(client, table, columns, rows, conflict = false) {
  if (!rows.length) return Promise.resolve();

  const batchSize = 400;

  return (async () => {
    for (let start = 0; start < rows.length; start += batchSize) {
      const batch = rows.slice(start, start + batchSize);
      const values = [];
      const placeholders = [];

      batch.forEach((row, rowIndex) => {
        const rowPlaceholders = row.map((value, colIndex) => {
          values.push(value);
          return `$${values.length}`;
        });

        placeholders.push(`(${rowPlaceholders.join(", ")})`);
      });

      const sql = `
        INSERT INTO ${table} (${columns.join(", ")})
        VALUES ${placeholders.join(", ")}
        ${conflict ? "ON CONFLICT DO NOTHING" : ""}
      `;

      await client.query(sql, values);
    }
  })();
}

async function existingTimestampKeys(
  client,
  table,
  column,
  userId,
  startDate,
  endDate
) {
  const result = await client.query(
    `SELECT ${column} FROM ${table}
     WHERE user_id = $1
       AND ${column} >= $2
       AND ${column} < $3`,
    [userId, startDate, endDate]
  );

  return new Set(
    result.rows.map(row => new Date(row[column]).getTime())
  );
}

async function seed() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    console.log("Creating demo accounts...");

    for (const user of demoUsers) {
      const passwordHash = await bcrypt.hash(PASSWORD, 10);

      await client.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         ON CONFLICT (email) DO NOTHING`,
        [user.name, user.email, passwordHash]
      );
    }

    const usersResult = await client.query(
      `SELECT id, name, email
       FROM users
       WHERE email = ANY($1::text[])
       ORDER BY email`,
      [demoUsers.map(user => user.email)]
    );

    if (usersResult.rows.length !== 4) {
      throw new Error("Could not find all four demo accounts.");
    }

    const firstDate = dateString(119);
    const lastDate = dateString(0);
    const startTimestamp = indiaTimestamp(firstDate, "00:00");
    const endTimestamp = indiaTimestamp(lastDate, "23:59");

    for (let userIndex = 0; userIndex < usersResult.rows.length; userIndex++) {
      const user = usersResult.rows[userIndex];
      const userNo = userIndex + 1;

      console.log(`Generating data for ${user.email}...`);

      const glucoseRows = [];
      const contextRows = [];
      const bpRows = [];
      const mealRows = [];
      const activityRows = [];

      for (let day = 0; day < 120; day++) {
        const date = dateString(day);

        // 1. Four glucose readings daily.
        const slots = [
          { slot: "MORNING", time: "07:00", base: 90, spread: 35 },
          { slot: "AFTER_BREAKFAST", time: "10:00", base: 120, spread: 65 },
          { slot: "AFTER_LUNCH", time: "14:30", base: 115, spread: 70 },
          { slot: "AFTER_DINNER", time: "21:00", base: 110, spread: 70 }
        ];

        for (let slotIndex = 0; slotIndex < slots.length; slotIndex++) {
          const slot = slots[slotIndex];
          const value =
            slot.base +
            ((day * 7 + userNo * 11 + slotIndex * 13) % slot.spread);

          glucoseRows.push([
            user.id,
            date,
            slot.time,
            slot.slot,
            value
          ]);
        }

        // 2. Daily context.
        contextRows.push([
          user.id,
          date,
          Number((6 + ((day + userNo * 2) % 40) / 10).toFixed(1)),
          2 + ((day + userNo) % 4),
          1 + ((day * 2 + userNo) % 5),
          (day + userNo) % 17 === 0,
          5 + ((day + userNo * 3) % 8)
        ]);

        // 3. Blood pressure every two days.
        if (day % 2 === 0) {
          const systolic = 112 + ((day * 3 + userNo * 7) % 38);
          const diastolic = 70 + ((day * 2 + userNo * 5) % 25);

          bpRows.push([
            user.id,
            systolic,
            diastolic,
            62 + ((day + userNo * 3) % 35),
            indiaTimestamp(date, "07:30"),
            ["HOME", "CLINIC", "OTHER"][day % 3],
            "Synthetic demonstration reading"
          ]);
        }

        // 4. Three meals daily and one snack every three days.
        const meals = [
          ["BREAKFAST", "08:00", "Breakfast: oats, eggs and fruit", "MODERATE", 45],
          ["LUNCH", "13:00", "Lunch: rice, dal and vegetables", "HIGH", 65],
          ["DINNER", "20:00", "Dinner: roti, vegetables and paneer", "MODERATE", 40]
        ];

        if (day % 3 === 0) {
          meals.push([
            "SNACK",
            "17:00",
            "Snack: fruit and nuts",
            "LOW",
            20
          ]);
        }

        for (const meal of meals) {
          mealRows.push([
            user.id,
            meal[0],
            indiaTimestamp(date, meal[1]),
            `DEMO: ${meal[2]}`,
            meal[3],
            meal[4]
          ]);
        }

        // 5. Activity every three days.
        if (day % 3 === 0) {
          activityRows.push([
            user.id,
            ["WALKING", "CYCLING", "YOGA", "RUNNING", "STRENGTH"][day % 5],
            indiaTimestamp(date, "06:30"),
            20 + ((day * 3 + userNo) % 41),
            ["LIGHT", "MODERATE", "VIGOROUS"][day % 3]
          ]);
        }
      }

      // Glucose and context have database uniqueness constraints.
      await bulkInsert(
        client,
        "readings",
        ["user_id", "reading_date", "reading_time", "time_slot", "glucose_value"],
        glucoseRows,
        true
      );

      await bulkInsert(
        client,
        "daily_context",
        [
          "user_id", "context_date", "sleep_hours",
          "sleep_quality", "stress_level", "felt_unwell", "water_glasses"
        ],
        contextRows,
        true
      );

      // Check existing timestamps before inserting optional records.
      // This makes rerunning the script safe for the same demo dates.
      const existingBP = await existingTimestampKeys(
        client, "blood_pressure_readings", "measured_at",
        user.id, startTimestamp, endTimestamp
      );

      const newBP = bpRows.filter(row =>
        !existingBP.has(new Date(row[4]).getTime())
      );

      await bulkInsert(
        client,
        "blood_pressure_readings",
        [
          "user_id", "systolic", "diastolic", "pulse_rate",
          "measured_at", "measurement_setting", "notes"
        ],
        newBP
      );

      const existingMeals = await existingTimestampKeys(
        client, "meal_logs", "meal_time",
        user.id, startTimestamp, endTimestamp
      );

      const newMeals = mealRows.filter(row =>
        !existingMeals.has(new Date(row[2]).getTime())
      );

      await bulkInsert(
        client,
        "meal_logs",
        [
          "user_id", "meal_type", "meal_time",
          "meal_description", "carbohydrate_level",
          "estimated_carbs_grams"
        ],
        newMeals
      );

      const existingActivities = await existingTimestampKeys(
        client, "activity_logs", "started_at",
        user.id, startTimestamp, endTimestamp
      );

      const newActivities = activityRows.filter(row =>
        !existingActivities.has(new Date(row[2]).getTime())
      );

      await bulkInsert(
        client,
        "activity_logs",
        [
          "user_id", "activity_type", "started_at",
          "duration_minutes", "intensity"
        ],
        newActivities
      );

      console.log(`Completed ${user.email}`);
    }

    // Verification summary.
    const verification = await client.query(`
      SELECT
        u.name,
        u.email,
        (SELECT COUNT(*) FROM readings r
         WHERE r.user_id = u.id) AS glucose_readings,
        (SELECT COUNT(*) FROM blood_pressure_readings bp
         WHERE bp.user_id = u.id) AS bp_readings,
        (SELECT COUNT(*) FROM daily_context dc
         WHERE dc.user_id = u.id) AS context_records,
        (SELECT COUNT(*) FROM meal_logs m
         WHERE m.user_id = u.id) AS meal_records,
        (SELECT COUNT(*) FROM activity_logs a
         WHERE a.user_id = u.id) AS activity_records
      FROM users u
      WHERE u.email = ANY($1::text[])
      ORDER BY u.email
    `, [demoUsers.map(user => user.email)]);

    await client.query("COMMIT");

    console.log("\nDEMO DATA CREATED SUCCESSFULLY\n");
    console.table(verification.rows);

    console.log("\nLogin password for all four accounts:", PASSWORD);
    console.log("Original accounts were not modified.");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("\nSEEDING FAILED. All changes were rolled back.");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
