// KOJOH extra skill questions: 15 per skill, added to the 10 in skills-data.js.
// lv: 1 easy, 2 medium, 3 hard. The right option is first (a: 0); pages shuffle before showing.
// The same questions are printed on the static practice pages (/sql-practice-questions and so on).
(function () {
  var M = {
 "sql": [
  {
   "lv": 1,
   "q": "Which keyword removes repeated rows from a result?",
   "o": [
    "DISTINCT",
    "UNIQUE ROWS",
    "GROUP",
    "CLEAN"
   ],
   "a": 0,
   "why": "SELECT DISTINCT city returns each city once."
  },
  {
   "lv": 1,
   "q": "Which rows does this keep?",
   "code": "SELECT * FROM orders WHERE amount BETWEEN 100 AND 200;",
   "o": [
    "Amounts from 100 to 200, including both ends",
    "Amounts above 100 and below 200 only",
    "Only amounts of exactly 100 or 200",
    "Amounts outside 100 to 200"
   ],
   "a": 0,
   "why": "BETWEEN includes both ends. Be careful with timestamps: an end date of 2026-03-31 stops at midnight and misses the rest of that day."
  },
  {
   "lv": 1,
   "q": "How do you find customers with no phone number stored?",
   "o": [
    "WHERE phone IS NULL",
    "WHERE phone = NULL",
    "WHERE phone = 0",
    "WHERE phone LIKE NULL"
   ],
   "a": 0,
   "why": "NULL means unknown, so nothing equals it, not even another NULL. Use IS NULL."
  },
  {
   "lv": 1,
   "q": "Which returns the 5 biggest orders?",
   "o": [
    "SELECT * FROM orders ORDER BY amount DESC LIMIT 5;",
    "SELECT * FROM orders ORDER BY amount LIMIT 5;",
    "SELECT TOP amount FROM orders;",
    "SELECT MAX(amount, 5) FROM orders;"
   ],
   "a": 0,
   "why": "DESC puts the biggest first and LIMIT keeps five rows. SQL Server uses SELECT TOP 5 instead of LIMIT."
  },
  {
   "lv": 1,
   "q": "What does an INNER JOIN return?",
   "o": [
    "Only rows that match in both tables",
    "Every row from the left table",
    "Every row from both tables",
    "Only rows that do not match"
   ],
   "a": 0,
   "why": "Rows without a partner on either side are dropped, so always compare the row count before and after."
  },
  {
   "lv": 2,
   "q": "What does this count?",
   "code": "SELECT COUNT(DISTINCT customer_id) FROM orders;",
   "o": [
    "How many different customers have ordered",
    "How many orders there are",
    "How many customers ordered exactly once",
    "How many customer ids are missing"
   ],
   "a": 0,
   "why": "Each customer is counted once, however many orders they placed."
  },
  {
   "lv": 2,
   "q": "What does this query list?",
   "code": "SELECT c.customer_id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;",
   "o": [
    "Customers who have never ordered",
    "Customers whose order id is wrong",
    "Every customer",
    "Customers with exactly one order"
   ],
   "a": 0,
   "why": "This is an anti-join. The LEFT JOIN keeps every customer, and the WHERE keeps only those with no match."
  },
  {
   "lv": 2,
   "q": "What does this return?",
   "code": "SELECT 100.0 * SUM(CASE WHEN status = 'Returned' THEN 1 ELSE 0 END) / COUNT(*)\nFROM orders;",
   "o": [
    "The return rate as a percentage",
    "The number of returned orders",
    "The value of returned orders",
    "The number of orders not returned"
   ],
   "a": 0,
   "why": "CASE turns each row into 1 or 0. Adding them and dividing by all rows gives the rate."
  },
  {
   "lv": 2,
   "q": "In PostgreSQL, what does <code>SELECT 5 / 2;</code> return?",
   "o": [
    "2",
    "2.5",
    "3",
    "An error"
   ],
   "a": 0,
   "why": "Dividing two integers drops the decimals. Write 5.0 / 2 or 100.0 * x / y when you need a percentage."
  },
  {
   "lv": 2,
   "q": "What is the difference between UNION and UNION ALL?",
   "o": [
    "UNION removes duplicate rows, UNION ALL keeps them",
    "UNION ALL removes duplicate rows, UNION keeps them",
    "UNION joins columns, UNION ALL joins rows",
    "There is no difference"
   ],
   "a": 0,
   "why": "Use UNION ALL to stack monthly files. UNION can silently delete two real sales that happen to look the same."
  },
  {
   "lv": 3,
   "q": "Scores are 90, 90 and 80. What does <code>RANK() OVER (ORDER BY score DESC)</code> give?",
   "o": [
    "1, 1, 3",
    "1, 1, 2",
    "1, 2, 3",
    "1, 2, 2"
   ],
   "a": 0,
   "why": "RANK leaves a gap after a tie. DENSE_RANK gives 1, 1, 2 and ROW_NUMBER gives 1, 2, 3."
  },
  {
   "lv": 3,
   "q": "You need each customer's latest order. Which column do you filter to 1?",
   "o": [
    "ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC)",
    "ROW_NUMBER() OVER (ORDER BY order_date DESC)",
    "MAX(order_date) OVER ()",
    "RANK() OVER (PARTITION BY order_date ORDER BY customer_id)"
   ],
   "a": 0,
   "why": "Number the orders inside each customer, newest first, in a CTE. Then keep row 1."
  },
  {
   "lv": 3,
   "q": "What does <code>growth</code> hold here?",
   "code": "SELECT month, sales,\n       sales - LAG(sales) OVER (ORDER BY month) AS growth\nFROM monthly;",
   "o": [
    "The change from the previous month",
    "The change from the first month",
    "The change to the next month",
    "The running total"
   ],
   "a": 0,
   "why": "LAG reads the row before. The first month has no row before it, so its growth is NULL."
  },
  {
   "lv": 3,
   "q": "Why do customers without orders disappear from this result?",
   "code": "SELECT c.name, o.order_id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'Paid';",
   "o": [
    "The WHERE on the right table removes the NULL rows, so it acts like an INNER JOIN",
    "LEFT JOIN always drops unmatched rows",
    "status needs an index",
    "The join condition is the wrong way round"
   ],
   "a": 0,
   "why": "Move the condition into the join: ON o.customer_id = c.customer_id AND o.status = 'Paid'."
  },
  {
   "lv": 3,
   "q": "The subquery returns one NULL. How many rows does this give?",
   "code": "SELECT * FROM customers\nWHERE customer_id NOT IN (SELECT customer_id FROM orders);",
   "o": [
    "None",
    "Every customer",
    "Customers without orders",
    "Only the customers whose id is NULL"
   ],
   "a": 0,
   "why": "Comparing with NULL gives unknown, so no row passes. Use NOT EXISTS, or filter the NULLs out of the subquery."
  }
 ],
 "excel": [
  {
   "lv": 1,
   "q": "What does <code>=TRIM(A2)</code> do?",
   "o": [
    "Removes extra spaces, leaving single spaces between words",
    "Cuts the text to 10 characters",
    "Rounds the number",
    "Removes all punctuation"
   ],
   "a": 0,
   "why": "Extra spaces are a common reason why two names that look the same do not match in a lookup."
  },
  {
   "lv": 1,
   "q": "Which formula joins the first name in A2 and the last name in B2 with a space?",
   "o": [
    "=A2&\" \"&B2",
    "=A2+B2",
    "=JOIN(A2,B2)",
    "=A2 AND B2"
   ],
   "a": 0,
   "why": "& joins text. TEXTJOIN(\" \",TRUE,A2:B2) does the same for longer lists."
  },
  {
   "lv": 1,
   "q": "What is the difference between COUNT and COUNTA?",
   "o": [
    "COUNT counts numbers, COUNTA counts every non-empty cell",
    "COUNTA counts numbers, COUNT counts every non-empty cell",
    "COUNT is for rows and COUNTA is for columns",
    "They always give the same answer"
   ],
   "a": 0,
   "why": "If COUNT is lower than COUNTA in an amount column, some numbers are stored as text."
  },
  {
   "lv": 1,
   "q": "Which tool deletes repeated rows in a table?",
   "o": [
    "Data > Remove Duplicates",
    "Home > Clear",
    "Insert > Slicer",
    "View > Split"
   ],
   "a": 0,
   "why": "Keep a copy of the raw sheet first, and note how many rows were removed."
  },
  {
   "lv": 1,
   "q": "What does <code>=IF(C2>=1000,\"Big\",\"Small\")</code> show when C2 is 1000?",
   "o": [
    "Big",
    "Small",
    "TRUE",
    "An error"
   ],
   "a": 0,
   "why": ">= includes 1000 itself."
  },
  {
   "lv": 2,
   "q": "B2:B5 holds 10, a blank cell, 20 and 0. What does <code>=AVERAGE(B2:B5)</code> return?",
   "o": [
    "10",
    "7.5",
    "15",
    "An error"
   ],
   "a": 0,
   "why": "AVERAGE skips the blank but counts the 0: (10 + 20 + 0) / 3 = 10."
  },
  {
   "lv": 2,
   "q": "A cell shows ₹1,250 but SUM treats it as 0. What is the likely cause?",
   "o": [
    "The number is stored as text",
    "The cell is formatted as currency",
    "The column is hidden",
    "SUM only works on whole numbers"
   ],
   "a": 0,
   "why": "Remove the rupee sign and comma with SUBSTITUTE or Find and Replace, then convert with VALUE."
  },
  {
   "lv": 2,
   "q": "Which formula gives the month number from a real date in A2?",
   "o": [
    "=MONTH(A2)",
    "=TEXT(A2,\"YYYY\")",
    "=DAY(A2)",
    "=MID(A2,4,2)"
   ],
   "a": 0,
   "why": "MONTH returns 1 to 12. MID would read the hidden serial number, not the date you see."
  },
  {
   "lv": 2,
   "q": "What does this count?",
   "code": "=COUNTIFS(B2:B100,\"Delhi\",C2:C100,\">500\")",
   "o": [
    "Rows where the city is Delhi and the amount is above 500",
    "Rows where either condition is true",
    "The total amount for Delhi above 500",
    "Rows where the city is not Delhi"
   ],
   "a": 0,
   "why": "Every condition pair in COUNTIFS must be true on the same row."
  },
  {
   "lv": 2,
   "q": "In a PivotTable, how do you show each region's share of the total?",
   "o": [
    "Show Values As > % of Grand Total",
    "Sort Largest to Smallest",
    "Add a slicer",
    "Change the number format to %"
   ],
   "a": 0,
   "why": "Changing the number format only adds a % sign. Show Values As does the division."
  },
  {
   "lv": 3,
   "q": "What does this return?",
   "code": "=SUMPRODUCT(B2:B4,C2:C4)   (B: 2, 3, 1   C: 10, 20, 50)",
   "o": [
    "130",
    "480",
    "80",
    "86"
   ],
   "a": 0,
   "why": "It multiplies row by row, then adds: 2 x 10 + 3 x 20 + 1 x 50 = 130."
  },
  {
   "lv": 3,
   "q": "Lookups fail even after TRIM. The names came from a web page. What should you try?",
   "o": [
    "Replace non-breaking spaces: SUBSTITUTE(A2,CHAR(160),\" \")",
    "Change the font",
    "Sort the table first",
    "Use UPPER on both columns"
   ],
   "a": 0,
   "why": "Web pages use character 160 as a space. TRIM only removes character 32, and lookups already ignore upper and lower case."
  },
  {
   "lv": 3,
   "q": "What does this do in Excel 365?",
   "code": "=UNIQUE(FILTER(A2:A100,B2:B100=\"Delhi\"))",
   "o": [
    "Lists each name in A once, for rows where B is Delhi",
    "Counts the Delhi rows",
    "Deletes the duplicate Delhi rows",
    "Sorts column A by city"
   ],
   "a": 0,
   "why": "FILTER keeps the matching rows and UNIQUE removes the repeats. The result spills down and updates by itself."
  },
  {
   "lv": 3,
   "q": "You average four regional conversion rates and get 12%. Total orders divided by total visits gives 9%. Which is the overall rate?",
   "o": [
    "9%, because regions have different numbers of visits",
    "12%, because it uses all four regions",
    "10.5%, the middle of the two",
    "Neither can be right"
   ],
   "a": 0,
   "why": "An average of averages gives a tiny region the same weight as a huge one. Divide the totals."
  },
  {
   "lv": 3,
   "q": "Order dates include a time. Which counts all orders placed on 31 March 2026?",
   "o": [
    "=COUNTIFS(A:A,\">=\"&DATE(2026,3,31),A:A,\"<\"&DATE(2026,4,1))",
    "=COUNTIF(A:A,DATE(2026,3,31))",
    "=COUNTIFS(A:A,\"<=\"&DATE(2026,3,31))",
    "=COUNTIF(A:A,\"March\")"
   ],
   "a": 0,
   "why": "A date with a time is a number with decimals, so an exact match only finds midnight. Use from the start of the day to before the next day."
  }
 ],
 "python": [
  {
   "lv": 1,
   "q": "What does <code>df.head(3)</code> show?",
   "o": [
    "The first 3 rows",
    "The first 3 columns",
    "The 3 biggest values",
    "3 random rows"
   ],
   "a": 0,
   "why": "Use df.sample(3) for random rows. It often shows mess that the first rows hide."
  },
  {
   "lv": 1,
   "q": "Which line counts how many times each city appears?",
   "o": [
    "df['city'].value_counts()",
    "df['city'].count()",
    "df['city'].unique()",
    "len(df['city'])"
   ],
   "a": 0,
   "why": "value_counts lists every value with its count, biggest first. Great for spotting spelling variants."
  },
  {
   "lv": 1,
   "q": "Which sorts by amount, biggest first?",
   "o": [
    "df.sort_values('amount', ascending=False)",
    "df.sort_values('amount')",
    "df.order_by('amount')",
    "df['amount'].sort()"
   ],
   "a": 0,
   "why": "sort_values goes from small to big unless you set ascending=False."
  },
  {
   "lv": 1,
   "q": "What does <code>len(' Delhi '.strip())</code> return?",
   "o": [
    "5",
    "7",
    "6",
    "1"
   ],
   "a": 0,
   "why": "strip removes the spaces at both ends, leaving the 5 letters of Delhi."
  },
  {
   "lv": 1,
   "q": "Which adds a new column <code>total</code>?",
   "o": [
    "df['total'] = df['qty'] * df['price']",
    "df.total() = df.qty * df.price",
    "df.add('total', qty * price)",
    "total(df) = df['qty'] * df['price']"
   ],
   "a": 0,
   "why": "pandas multiplies the two columns row by row."
  },
  {
   "lv": 2,
   "q": "The amount column holds text like \"₹1,250\". Which turns it into numbers?",
   "o": [
    "df['amount'].str.replace('[₹,]', '', regex=True).astype(float)",
    "df['amount'].astype(float)",
    "df['amount'].round()",
    "df['amount'].to_number()"
   ],
   "a": 0,
   "why": "Remove the symbol and comma first. astype(float) alone raises an error."
  },
  {
   "lv": 2,
   "q": "What happens to a value that is not a valid date?",
   "code": "pd.to_datetime(df['date'], errors='coerce')",
   "o": [
    "It becomes NaT (missing)",
    "The code stops with an error",
    "The row is deleted",
    "It becomes today's date"
   ],
   "a": 0,
   "why": "Always count the NaT values afterwards, so bad dates do not vanish quietly."
  },
  {
   "lv": 2,
   "q": "<code>date</code> is a datetime column. Which gives total sales per month?",
   "o": [
    "df.groupby(df['date'].dt.to_period('M'))['amount'].sum()",
    "df.groupby('month')['amount']",
    "df['amount'].sum('month')",
    "df.groupby(df['date'])['amount'].sum()"
   ],
   "a": 0,
   "why": "to_period(\"M\") keeps the year, so January 2026 and January 2027 stay separate."
  },
  {
   "lv": 2,
   "q": "What does this print?",
   "code": "s = pd.Series([10, None, 20])\nprint(s.mean())",
   "o": [
    "15.0",
    "10.0",
    "nan",
    "An error"
   ],
   "a": 0,
   "why": "pandas skips missing values: (10 + 20) / 2."
  },
  {
   "lv": 2,
   "q": "What does this return?",
   "code": "df.groupby('city').agg(orders=('order_id', 'nunique'), sales=('amount', 'sum'))",
   "o": [
    "One row per city, with unique orders and total sales",
    "One row per order",
    "Two separate tables",
    "Only the city with the most sales"
   ],
   "a": 0,
   "why": "Named aggregation gives you clear column names in one step."
  },
  {
   "lv": 3,
   "q": "Orders has 100 rows. After a left merge with customers you have 104. Why?",
   "o": [
    "Some customer ids appear more than once in customers",
    "A left merge always adds rows",
    "4 orders had no customer",
    "The merge sorted the data"
   ],
   "a": 0,
   "why": "Each repeated id copies the order. Pass validate=\"many_to_one\" and pandas raises an error instead."
  },
  {
   "lv": 3,
   "q": "What does this add to each row?",
   "code": "df['share'] = df['amount'] / df.groupby('city')['amount'].transform('sum')",
   "o": [
    "The order's share of its city's total",
    "The order's share of all sales",
    "The city's share of all sales",
    "The city's average order"
   ],
   "a": 0,
   "why": "transform returns one value per original row, so you can divide without a merge."
  },
  {
   "lv": 3,
   "q": "What does this print?",
   "code": "def add(x, items=[]):\n    items.append(x)\n    return items\n\nadd(1)\nprint(add(2))",
   "o": [
    "[1, 2]",
    "[2]",
    "[1]",
    "An error"
   ],
   "a": 0,
   "why": "The default list is created once and shared between calls. Use items=None and create the list inside."
  },
  {
   "lv": 3,
   "q": "You fill missing ages with the average of the whole dataset, then split into train and test. What is the problem?",
   "o": [
    "The average used test rows, so information leaked into training",
    "Averages cannot be used for ages",
    "The split should always be 50/50",
    "There is no problem"
   ],
   "a": 0,
   "why": "Split first, learn the average from the training rows, then apply it to both parts."
  },
  {
   "lv": 3,
   "q": "What does this give you?",
   "code": "df.pivot_table(index='city', columns='month', values='amount', aggfunc='sum', fill_value=0)",
   "o": [
    "A city by month grid of total amounts, with 0 where there were no sales",
    "A list of cities sorted by month",
    "The average amount per city",
    "One column per order"
   ],
   "a": 0,
   "why": "It is the pandas version of an Excel PivotTable."
  }
 ],
 "powerbi": [
  {
   "lv": 1,
   "q": "Which visual is best for one headline number, such as total sales?",
   "o": [
    "Card",
    "Scatter chart",
    "Matrix",
    "Map"
   ],
   "a": 0,
   "why": "A card shows a single value clearly. Put the most important one at the top left."
  },
  {
   "lv": 1,
   "q": "What does a slicer do?",
   "o": [
    "Lets the reader filter the page",
    "Cuts a table into two",
    "Deletes rows from the data",
    "Adds a new measure"
   ],
   "a": 0,
   "why": "Slicers are filters the reader can see and click."
  },
  {
   "lv": 1,
   "q": "Which Power Query step stacks January and February files with the same columns?",
   "o": [
    "Append Queries",
    "Merge Queries",
    "Pivot Column",
    "Group By"
   ],
   "a": 0,
   "why": "Append adds rows. Merge adds columns by matching a key, like a join."
  },
  {
   "lv": 1,
   "q": "Total sales by 12 product names that are long. Which chart reads best?",
   "o": [
    "Horizontal bar chart",
    "Pie chart",
    "Line chart",
    "Gauge"
   ],
   "a": 0,
   "why": "Horizontal bars leave room for long names, and lengths are easy to compare."
  },
  {
   "lv": 1,
   "q": "What does this measure return?",
   "code": "Orders = DISTINCTCOUNT(Sales[OrderID])",
   "o": [
    "The number of different orders",
    "The number of rows in Sales",
    "The total sales",
    "The number of different products"
   ],
   "a": 0,
   "why": "If one order has several lines, COUNTROWS would count it more than once."
  },
  {
   "lv": 2,
   "q": "Products has one row per product, Sales has many. Which relationship should you create?",
   "o": [
    "One-to-many, from Products to Sales",
    "Many-to-many",
    "One-to-one",
    "None, use a merge every time"
   ],
   "a": 0,
   "why": "Filters flow from the one side (Products) to the many side (Sales)."
  },
  {
   "lv": 2,
   "q": "A product's sales show under \"(Blank)\" in a visual. What is the usual cause?",
   "o": [
    "The product id in Sales does not exist in Products",
    "The measure is wrong",
    "The theme is missing",
    "The report is too old"
   ],
   "a": 0,
   "why": "Power BI adds a blank row for ids that have no match. Find them and fix the product table."
  },
  {
   "lv": 2,
   "q": "What does this return when a slicer selects 2026?",
   "code": "Sales YTD = TOTALYTD([Sales], 'Date'[Date])",
   "o": [
    "Sales from 1 January up to the latest date in the current filter",
    "Sales for the last 12 months",
    "Sales for all years",
    "Sales for the last month only"
   ],
   "a": 0,
   "why": "On a month axis it grows through the year and restarts in January. For an Indian financial year, add \"31/3\" as the year end."
  },
  {
   "lv": 2,
   "q": "Where should you remove columns you will never use?",
   "o": [
    "In Power Query, before loading",
    "On the report page, by hiding visuals",
    "In the Format pane",
    "In the published app"
   ],
   "a": 0,
   "why": "Fewer columns means a smaller and faster model."
  },
  {
   "lv": 2,
   "q": "What does this return?",
   "code": "High Orders = CALCULATE([Orders], Sales[Amount] > 1000)",
   "o": [
    "The number of orders above 1,000",
    "The total value of orders above 1,000",
    "Every order plus 1,000",
    "An error"
   ],
   "a": 0,
   "why": "CALCULATE evaluates the measure again with an extra filter."
  },
  {
   "lv": 3,
   "q": "Average Price is right on each row, but the total row looks wrong. The measure is <code>SUM(Sales[Amount]) / SUM(Sales[Qty])</code>. What is happening?",
   "o": [
    "The total is calculated from all sales, it is not the average of the rows above",
    "The total row is always wrong in Power BI",
    "The measure needs ROUND",
    "The matrix must be sorted"
   ],
   "a": 0,
   "why": "A total is the measure evaluated without the row filter. Here it is the correct overall average price."
  },
  {
   "lv": 3,
   "q": "Which gives each product's rank by sales in a table?",
   "o": [
    "RANKX(ALL(Products[Name]), [Sales])",
    "RANKX(Products[Name], [Sales])",
    "RANK([Sales])",
    "TOPN(1, Products, [Sales])"
   ],
   "a": 0,
   "why": "Without ALL, each row only sees its own product, so every rank would be 1."
  },
  {
   "lv": 3,
   "q": "What does ALLSELECTED do in this measure?",
   "code": "DIVIDE([Sales], CALCULATE([Sales], ALLSELECTED(Products)))",
   "o": [
    "Gives the share of what the reader has selected in slicers",
    "Gives the share of all products, ignoring slicers",
    "Selects every product",
    "Returns 100% on every row"
   ],
   "a": 0,
   "why": "ALL ignores the slicer as well. ALLSELECTED keeps the reader's choice as the 100%."
  },
  {
   "lv": 3,
   "q": "Sales has OrderDate and ShipDate, both linked to one Date table. How do you show sales by ship date?",
   "o": [
    "CALCULATE([Sales], USERELATIONSHIP(Sales[ShipDate], 'Date'[Date]))",
    "Delete the OrderDate relationship",
    "Make both relationships active",
    "Change ShipDate to text"
   ],
   "a": 0,
   "why": "Only one relationship between two tables can be active. USERELATIONSHIP switches on the other one inside a measure."
  },
  {
   "lv": 3,
   "q": "Each region manager must see only their own region. What do you set up?",
   "o": [
    "Row-level security roles",
    "A slicer with a default value",
    "A hidden page for each region",
    "A separate theme"
   ],
   "a": 0,
   "why": "A slicer can be changed by the reader. Row-level security filters the data for each user."
  }
 ],
 "stats": [
  {
   "lv": 1,
   "q": "What is the mean of 4, 8 and 12?",
   "o": [
    "8",
    "12",
    "24",
    "4"
   ],
   "a": 0,
   "why": "Add them up (24) and divide by how many there are (3)."
  },
  {
   "lv": 1,
   "q": "A coupon is used by 45 of 300 customers. What percentage is that?",
   "o": [
    "15%",
    "45%",
    "6.7%",
    "30%"
   ],
   "a": 0,
   "why": "45 / 300 = 0.15, or 15%."
  },
  {
   "lv": 1,
   "q": "Conversion goes from 4% to 5%. Which statement is right?",
   "o": [
    "It rose by 1 percentage point, or 25%",
    "It rose by 1%",
    "It rose by 5%",
    "It rose by 20%"
   ],
   "a": 0,
   "why": "Points are the plain difference. The relative change is 1 / 4 = 25%."
  },
  {
   "lv": 1,
   "q": "Which chart shows how order values are spread out?",
   "o": [
    "Histogram",
    "Pie chart",
    "Line chart",
    "Gauge"
   ],
   "a": 0,
   "why": "A histogram shows the shape: where most values sit and how long the tail is."
  },
  {
   "lv": 1,
   "q": "What is an outlier?",
   "o": [
    "A value far away from the rest",
    "A missing value",
    "The most common value",
    "A repeated row"
   ],
   "a": 0,
   "why": "Check it before removing it. It may be an error, or your most important customer."
  },
  {
   "lv": 2,
   "q": "Half of all deliveries take under 30 minutes and 95% take under 55. What is 55 called?",
   "o": [
    "The 95th percentile",
    "The mean",
    "The standard deviation",
    "The mode"
   ],
   "a": 0,
   "why": "Percentiles describe the slow tail that an average hides."
  },
  {
   "lv": 2,
   "q": "Two stores both average ₹500 a bill. Store A has a standard deviation of ₹50 and store B ₹400. What do you know?",
   "o": [
    "Bills in store B vary far more",
    "Store B earns more",
    "Store A has more customers",
    "The averages must be wrong"
   ],
   "a": 0,
   "why": "The same average can hide very different customers. Look at the spread as well."
  },
  {
   "lv": 2,
   "q": "You ask people outside a gym how often Indians exercise. What is wrong?",
   "o": [
    "The sample is not representative of all Indians",
    "The sample is too honest",
    "The question is too short",
    "Nothing"
   ],
   "a": 0,
   "why": "This is selection bias. A bigger sample from the same place does not fix it."
  },
  {
   "lv": 2,
   "q": "You make the sample 4 times bigger. What happens to the margin of error?",
   "o": [
    "It halves",
    "It becomes 4 times smaller",
    "It doubles",
    "It stays the same"
   ],
   "a": 0,
   "why": "The margin of error shrinks with the square root of the sample size, and the square root of 4 is 2."
  },
  {
   "lv": 2,
   "q": "A fair coin lands on heads 5 times in a row. What is the chance of heads next?",
   "o": [
    "50%",
    "Less than 50%",
    "More than 50%",
    "About 3%"
   ],
   "a": 0,
   "why": "Tosses are independent, so the coin does not remember. The 3% is the chance of 5 heads in a row before you start."
  },
  {
   "lv": 3,
   "q": "You test 20 different metrics at the 5% level and nothing has really changed. How many would you expect to look significant?",
   "o": [
    "About 1",
    "None",
    "About 5",
    "All 20"
   ],
   "a": 0,
   "why": "20 x 5% = 1. Choose one main metric before the test, or correct for multiple tests."
  },
  {
   "lv": 3,
   "q": "1% of payments are fraud. A model catches 90% of fraud and wrongly flags 5% of good payments. Of the flagged payments, about how many are really fraud?",
   "o": [
    "About 15%",
    "About 90%",
    "About 95%",
    "About 50%"
   ],
   "a": 0,
   "why": "Per 10,000 payments: 90 frauds caught and 495 good ones flagged. 90 / 585 is about 15%."
  },
  {
   "lv": 3,
   "q": "You check an A/B test every day and stop as soon as p drops below 0.05. What is the risk?",
   "o": [
    "Far more than 5% false winners",
    "Fewer than 5% false winners",
    "The test takes too long",
    "No risk, this saves time"
   ],
   "a": 0,
   "why": "Every look is another chance to be fooled. Fix the sample size first, or use a method built for early looks."
  },
  {
   "lv": 3,
   "q": "Stores with more staff have higher sales. Should you add staff everywhere to raise sales?",
   "o": [
    "Not from this alone, big stores have both more staff and more sales",
    "Yes, staff clearly cause sales",
    "No, staff reduce sales",
    "Only if the correlation is above 0.5"
   ],
   "a": 0,
   "why": "Store size is a confounder. Compare stores of a similar size, or run a trial."
  },
  {
   "lv": 3,
   "q": "The 10 worst stores last month got training, and most improved this month. What should you check first?",
   "o": [
    "Whether similar stores without training improved as well",
    "Nothing, the training worked",
    "Whether the trainer was paid",
    "Whether the stores can be closed"
   ],
   "a": 0,
   "why": "Very bad months are often followed by more normal ones on their own. That is regression to the mean, so you need a comparison group."
  }
 ]
};
  (window.KOJOH_SKILLS || []).forEach(function (s) {
    s.qs.forEach(function (q, i) { q.lv = i < 4 ? 1 : i < 7 ? 2 : 3; });
    s.pool = s.qs.concat(M[s.id] || []);
  });
})();
