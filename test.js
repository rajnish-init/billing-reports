const reports = require("./billingReports");

async function main() {
  const month = "2025-11";

  console.log("Monthly Cost:", await reports.getMonthlyCost(month));
  console.log("Daily Cost:", await reports.getDailyCost(month));
  console.log("By Service:", await reports.getCostByService(month));
  console.log("By Project:", await reports.getCostByProject(month));
  console.log("By SKU:", await reports.getCostBySku(month));
}

main();
