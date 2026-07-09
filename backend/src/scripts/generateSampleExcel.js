const path = require('path');
const fs = require('fs/promises');
const xlsx = require('xlsx');

async function run() {
  const employees = [
    "Aarav Sharma", "Meera Iyer", "Karan Gupta", "Ishani Reddy", "Rohan Verma",
    "Sanya Malhotra", "Arjun Nair", "Zoya Khan", "Kabir Singh", "Ananya Das",
    "Vikram Rao", "Tara Kapoor", "Siddharth Bose", "Riya Sen", "Aditya Joshi",
    "Priya Mishra", "Yash Patel", "Sneha Kulkarni", "Aman Saxena", "Nandini Gupta",
    "Rahul Dravid", "Shikha Pandey", "Vijay Kumar", "Rekha Sharma", "Amit Shah",
    "Deepa Malik", "Suresh Raina", "Kavita Krishnamurthy", "Manish Pandey", "Pooja Hegde",
    "Ravi Shastri", "Sushma Swaraj", "Arun Jaitley", "Smriti Irani", "Nitish Kumar",
    "Mamata Banerjee", "Arvind Kejriwal", "Uddhav Thackeray", "Sharad Pawar", "Yogi Adityanath",
    "Rahul Gandhi", "Sonia Gandhi", "Manmohan Singh", "Pratibha Patil", "Pranab Mukherjee",
    "Abdul Kalam", "Atal Bihari Vajpayee", "Indira Gandhi", "Jawaharlal Nehru", "Mahatma Gandhi"
  ];

  const rows = employees.map((name, index) => {
    const basic = 20000 + (index * 500);
    const allowances = Math.floor(basic * 0.15);
    const deductions = Math.floor(basic * 0.05);
    return {
      'Employee Name': name,
      'Employee ID': `EMP${String(index + 1).padStart(3, '0')}`,
      'Basic Salary': basic,
      'Allowances': allowances,
      'Deductions': deductions,
      'Net Salary': basic + allowances - deductions,
      'Month': 'May 2026'
    };
  });

  const workbook = xlsx.utils.book_new();
  const sheet = xlsx.utils.json_to_sheet(rows);
  xlsx.utils.book_append_sheet(workbook, sheet, 'Salary Upload');

  const outputDir = path.join(process.cwd(), 'samples');
  await fs.mkdir(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, 'salary-upload-sample.xlsx');
  xlsx.writeFile(workbook, outputPath);
  console.log(`Sample Excel file created at ${outputPath}`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});