// API field -> database column, for everything a person may edit.
const columns = {
  name: "name",
  age: "age",
  weight: "weight",
  height: "height",
  gender: "gender",
  diet: "diet",
  occupation: "occupation",
  condition: "condition",
  goal: "goal",
  dailyCalorieIntake: "daily_calorie_intake",
  dailyCalorieBurn: "daily_calorie_burn",
  weeklyBudget: "weekly_budget",
  onboarded: "onboarded",
};

export const toUser = (row) => {
  const user = {
    id: row.id,
    email: row.email,
    username: row.username,
    createdAt: row.created_at,
  };
  for (const [field, column] of Object.entries(columns)) {
    if (row[column] !== null) user[field] = row[column];
  }
  user.onboarded = Boolean(row.onboarded);
  return user;
};

export const updateUser = (db, id, updates) => {
  const fields = Object.keys(updates).filter((field) => updates[field] !== undefined);
  if (fields.length) {
    const assignments = fields.map((field) => `${columns[field]} = ?`).join(", ");
    const values = fields.map((field) =>
      typeof updates[field] === "boolean" ? Number(updates[field]) : updates[field],
    );
    db.prepare(`UPDATE users SET ${assignments} WHERE id = ?`).run(...values, id);
  }
  return toUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id));
};
