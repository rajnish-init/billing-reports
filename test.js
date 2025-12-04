require('dotenv').config();
const reports = require("./billingReports");

/**
 * Parse command-line arguments for flexible date input
 * Supports:
 * - YYYY-MM format (e.g., "2025-11")
 * - Date range: YYYY-MM-DD YYYY-MM-DD (e.g., "2025-11-01 2025-11-30")
 * - Relative dates: "current", "last-month"
 */
function parseArgs() {
    const args = process.argv.slice(2);

    // Show usage if --help or -h
    if (args.includes('--help') || args.includes('-h')) {
        showUsage();
        process.exit(0);
    }

    // No arguments: use environment variable or current month
    if (args.length === 0) {
        const defaultMonth = process.env.DEFAULT_MONTH;
        if (defaultMonth) {
            console.log(`📅 Using DEFAULT_MONTH from .env: ${defaultMonth}`);
            return { month: defaultMonth };
        }
        // Use current month
        const now = new Date();
        const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        console.log(`📅 Using current month: ${currentMonth}`);
        return { month: currentMonth };
    }

    const firstArg = args[0].toLowerCase();

    // Handle relative dates
    if (firstArg === 'current') {
        const now = new Date();
        const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        console.log(`📅 Current month: ${currentMonth}`);
        return { month: currentMonth };
    }

    if (firstArg === 'last-month') {
        const now = new Date();
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const month = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, '0')}`;
        console.log(`📅 Last month: ${month}`);
        return { month };
    }

    // Handle YYYY-MM format
    if (/^\d{4}-\d{2}$/.test(firstArg)) {
        console.log(`📅 Using month: ${firstArg}`);
        return { month: firstArg };
    }

    // Handle date range (future enhancement placeholder)
    if (args.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(firstArg) && /^\d{4}-\d{2}-\d{2}$/.test(args[1])) {
        console.log(`📅 Using custom date range: ${firstArg} to ${args[1]}`);
        // For now, extract month from the start date
        const month = firstArg.substring(0, 7);
        return { month };
    }

    console.error(`❌ Invalid date format: ${firstArg}`);
    showUsage();
    process.exit(1);
}

function showUsage() {
    console.log(`
📊 GCP Billing Reports - Usage

  node test.js [options]

Options:
  YYYY-MM              Query specific month (e.g., 2025-11)
  current              Query current month
  last-month           Query previous month
  --help, -h           Show this help message

Examples:
  node test.js                    # Use DEFAULT_MONTH from .env or current month
  node test.js 2025-11            # Query November 2025
  node test.js current            # Query current month
  node test.js last-month         # Query last month

Environment Variables (set in .env):
  BIGQUERY_TABLE       BigQuery billing export table (required)
  DEFAULT_MONTH        Default month to query (optional)
  `);
}

async function main() {
    const { month } = parseArgs();

    console.log("\n🔍 Fetching billing reports...\n");

    try {
        console.log("💰 Monthly Cost:");
        console.log(await reports.getMonthlyCost(month));
        console.log("\n");

        console.log("📅 Daily Cost:");
        console.log(await reports.getDailyCost(month));
        console.log("\n");

        console.log("🏢 Cost by Service:");
        console.log(await reports.getCostByService(month));
        console.log("\n");

        console.log("📦 Cost by Project:");
        console.log(await reports.getCostByProject(month));
        console.log("\n");

        console.log("🔧 Cost by SKU:");
        console.log(await reports.getCostBySku(month));
    } catch (error) {
        console.error("❌ Error fetching billing reports:", error.message);
        process.exit(1);
    }
}

main();
