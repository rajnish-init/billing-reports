require('dotenv').config();
const { BigQuery } = require("@google-cloud/bigquery");
const bigquery = new BigQuery();

// Get table from environment variable or use default
const TABLE = process.env.BIGQUERY_TABLE || "test_export.gcp_billing_export_resource_v1_017950_2A9F70_F0F811";

if (!process.env.BIGQUERY_TABLE) {
    console.warn("⚠️  BIGQUERY_TABLE not set in .env, using default table");
}

// Helper: build date range for month
function getMonthRange(month) {
    const start = `${month}-01`;

    // Use JavaScript to calculate last day of month
    const [year, m] = month.split("-");
    const lastDay = new Date(year, m, 0).getDate(); // e.g., Nov → 30

    const end = `${month}-${lastDay}`;
    return { start, end };
}

// 1️⃣ Monthly Total Cost
async function getMonthlyCost(month) {
    const { start, end } = getMonthRange(month);

    const query = `
    SELECT
      FORMAT_DATE('%Y-%m', usage_start_time) AS month,
      SUM(cost) AS total_cost
    FROM \`${TABLE}\`
    WHERE DATE(usage_start_time) BETWEEN DATE("${start}") AND DATE("${end}")
    GROUP BY month
    ORDER BY month DESC
  `;

    const [rows] = await bigquery.query(query);
    return rows;
}

// 2️⃣ Daily Cost
async function getDailyCost(month) {
    const { start, end } = getMonthRange(month);

    const query = `
    SELECT
      DATE(usage_start_time) AS day,
      SUM(cost) AS total_cost
    FROM \`${TABLE}\`
    WHERE DATE(usage_start_time) BETWEEN DATE("${start}") AND DATE("${end}")
    GROUP BY day
    ORDER BY day DESC
  `;

    const [rows] = await bigquery.query(query);
    return rows;
}

// 3️⃣ Cost by Service
async function getCostByService(month) {
    const { start, end } = getMonthRange(month);

    const query = `
    SELECT
      service.description AS service,
      SUM(cost) AS total_cost
    FROM \`${TABLE}\`
    WHERE DATE(usage_start_time) BETWEEN DATE("${start}") AND DATE("${end}")
    GROUP BY service
    ORDER BY total_cost DESC
  `;

    const [rows] = await bigquery.query(query);
    return rows;
}

// 4️⃣ Cost by Project
async function getCostByProject(month) {
    const { start, end } = getMonthRange(month);

    const query = `
    SELECT
      project.id AS project_id,
      SUM(cost) AS total_cost
    FROM \`${TABLE}\`
    WHERE DATE(usage_start_time) BETWEEN DATE("${start}") AND DATE("${end}")
    GROUP BY project_id
    ORDER BY total_cost DESC
  `;

    const [rows] = await bigquery.query(query);
    return rows;
}

// 5️⃣ Cost by SKU
async function getCostBySku(month) {
    const { start, end } = getMonthRange(month);

    const query = `
    SELECT
      sku.id AS sku_id,
      sku.description AS sku_description,
      service.description AS service,
      SUM(cost) AS total_cost
    FROM \`${TABLE}\`
    WHERE DATE(usage_start_time) BETWEEN DATE("${start}") AND DATE("${end}")
    GROUP BY sku_id, sku_description, service
    ORDER BY total_cost DESC
  `;

    const [rows] = await bigquery.query(query);
    return rows;
}

// Export all functions
module.exports = {
    getMonthlyCost,
    getDailyCost,
    getCostByService,
    getCostByProject,
    getCostBySku
};
