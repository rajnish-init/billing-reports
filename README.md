# GCP Billing Reports

A flexible Node.js tool to query and analyze GCP billing data from BigQuery with easy-to-use date/time configuration.

## Features

- 📊 **Multiple Cost Reports**: Monthly totals, daily breakdown, costs by service, project, and SKU
- 🎯 **Flexible Date Input**: Command-line arguments, relative dates, or environment variables
- ⚙️ **Easy Configuration**: Environment variables for BigQuery table and defaults
- 🚀 **Simple CLI**: Intuitive command-line interface with helpful usage info

## Prerequisites

- Node.js (v14 or higher)
- GCP project with billing export enabled
- BigQuery billing export table
- GCP authentication configured (via `gcloud auth application-default login` or service account)

## Setup

### 1. Install Dependencies

```bash
npm install
```

This will install:
- `@google-cloud/bigquery` - BigQuery client library
- `dotenv` - Environment variable management

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and set your BigQuery table:

```env
BIGQUERY_TABLE=your_project.your_dataset.gcp_billing_export_resource_v1_XXXXXX_XXXXXX_XXXXXX
DEFAULT_MONTH=2025-11
```

**Note**: The `DEFAULT_MONTH` is optional. If not set, the tool will use the current month when no date argument is provided.

### 3. Authenticate with GCP

Ensure you have GCP credentials configured:

```bash
gcloud auth application-default login
```

Alternatively, set the `GOOGLE_APPLICATION_CREDENTIALS` environment variable to point to your service account key file.

## Usage

### Basic Usage

Query billing data for a specific month:

```bash
node test.js 2025-11
```

Or using the npm script:

```bash
npm start 2025-11
```

### Date Format Options

#### 1. Specific Month (YYYY-MM)
```bash
node test.js 2025-11
```

#### 2. Current Month
```bash
node test.js current
```

#### 3. Last Month
```bash
node test.js last-month
```

#### 4. Default (from .env or current month)
```bash
node test.js
```

### Help

Display usage information:

```bash
node test.js --help
```

## Output

The tool generates five types of reports:

1. **💰 Monthly Cost**: Total cost for the specified month
2. **📅 Daily Cost**: Daily breakdown of costs
3. **🏢 Cost by Service**: Costs grouped by GCP service
4. **📦 Cost by Project**: Costs grouped by GCP project
5. **🔧 Cost by SKU**: Detailed costs by SKU (Stock Keeping Unit)

### Example Output

```
📅 Using month: 2025-11

🔍 Fetching billing reports...

💰 Monthly Cost:
[
  { month: '2025-11', total_cost: 1234.56 }
]

📅 Daily Cost:
[
  { day: 2025-11-30, total_cost: 45.67 },
  { day: 2025-11-29, total_cost: 42.34 },
  ...
]

🏢 Cost by Service:
[
  { service: 'Compute Engine', total_cost: 567.89 },
  { service: 'Cloud Storage', total_cost: 234.56 },
  ...
]
```

## File Structure

```
billing-reports/
├── .env.example          # Environment variable template
├── .gitignore            # Git ignore rules
├── billingReports.js     # Core billing query functions
├── test.js               # CLI interface and main entry point
├── package.json          # Project dependencies
└── README.md             # This file
```

## Functions API

The `billingReports.js` module exports the following functions:

### `getMonthlyCost(month)`
Returns total cost for the specified month.

### `getDailyCost(month)`
Returns daily cost breakdown for the specified month.

### `getCostByService(month)`
Returns costs grouped by GCP service.

### `getCostByProject(month)`
Returns costs grouped by GCP project.

### `getCostBySku(month)`
Returns detailed costs by SKU.

**Parameters:**
- `month` (string): Month in `YYYY-MM` format

**Returns:** Promise resolving to an array of BigQuery rows

## Customization

### Using in Your Own Code

You can import the functions directly:

```javascript
const reports = require('./billingReports');

async function myCustomReport() {
  const month = '2025-11';
  const monthlyCost = await reports.getMonthlyCost(month);
  console.log(monthlyCost);
}
```

### Adding Custom Queries

Edit `billingReports.js` to add your own SQL queries. Follow the existing pattern:

```javascript
async function getCustomReport(month) {
  const { start, end } = getMonthRange(month);
  
  const query = `
    SELECT
      -- your custom fields
    FROM \`${TABLE}\`
    WHERE DATE(usage_start_time) BETWEEN DATE("${start}") AND DATE("${end}")
    -- your custom logic
  `;
  
  const [rows] = await bigquery.query(query);
  return rows;
}

module.exports = {
  // ... existing exports
  getCustomReport
};
```

## Troubleshooting

### "BIGQUERY_TABLE not set" Warning

If you see this warning, create a `.env` file with your BigQuery table name. The tool will use a default table as fallback, but it likely won't match your setup.

### Authentication Errors

Ensure you've authenticated with GCP:
```bash
gcloud auth application-default login
```

### BigQuery Permission Errors

Verify your account has the following IAM roles:
- `BigQuery Data Viewer`
- `BigQuery Job User`

## License

ISC
