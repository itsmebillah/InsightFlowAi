"use client";

import { useState, useRef } from "react";

import { parseExcelFile } from "@/lib/parser";

import { saveAs } from "file-saver";

import jsPDF from "jspdf";

import html2canvas from "html2canvas";

import * as XLSX from "xlsx";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

type KPIState = {
  totalSales: number;
  totalOrders: number;
  averageSales: number;
};

type DataValue = string | number | boolean | Date | null | undefined;
type DataRow = Record<string, DataValue>;
type SalesDatum = { name: string; sales: number; profit?: number; quantity?: number };
type TrendDatum = { month: string; sales: number };
type ChartClickState = { activeLabel?: string | number };

export default function FileUpload() {

  // =========================
  // STATES
  // =========================

  const [file, setFile] =
    useState<File | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [allData, setAllData] =
    useState<DataRow[]>([]);

  const [tableData, setTableData] =
    useState<DataRow[]>([]);

  const [chartData, setChartData] =
    useState<SalesDatum[]>([]);

  const [trendData, setTrendData] =
    useState<TrendDatum[]>([]);

  const [topProducts, setTopProducts] =
    useState<SalesDatum[]>([]);

  const [topCustomers, setTopCustomers] =
    useState<SalesDatum[]>([]);

  const [regionChartData, setRegionChartData] =
    useState<SalesDatum[]>([]);

  const [selectedRegion, setSelectedRegion] =
    useState("All");

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState("All");

  const [selectedMetric, setSelectedMetric] =
    useState("sales");

  const [searchQuery, setSearchQuery] =
    useState("");

  const [startDate, setStartDate] =
    useState("");

  const [endDate, setEndDate] =
    useState("");

  const [profitMargin, setProfitMargin] =
    useState(0);

  const [growthRate, setGrowthRate] =
    useState(0);

  const [selectedChartItem, setSelectedChartItem] =
    useState("");

  const [kpis, setKpis] =
    useState<KPIState>({
      totalSales: 0,
      totalOrders: 0,
      averageSales: 0,
    });

  // TABLE

  const [currentPage, setCurrentPage] =
    useState(1);

  const rowsPerPage = 10;

  const [sortColumn, setSortColumn] =
    useState("");

  const [sortDirection, setSortDirection] =
    useState<
      "asc" | "desc"
    >("asc");

  // REF

  const dashboardRef =
    useRef<HTMLDivElement>(null);

  // COLORS

  const COLORS = [
    "#2563eb",
    "#16a34a",
    "#dc2626",
    "#ca8a04",
    "#9333ea",
  ];

  // =========================
  // DETECT COLUMN
  // =========================

  const detectColumn = (
    columns: string[],
    possibleNames: string[]
  ) => {

    return columns.find((col) =>
      possibleNames.some((name) =>
        col.toLowerCase().includes(
          name.toLowerCase()
        )
      )
    );
  };

  // =========================
  // FILTER OPTIONS
  // =========================

  const regions = [
    "All",
    ...new Set(
      allData.map(
        (row) =>
          String(
            row.Region ||
            row.region ||
            "Unknown"
          )
      )
    ),
  ];

  const categories = [
    "All",
    ...new Set(
      allData.map(
        (row) =>
          String(
            row.Category ||
            row.category ||
            "Unknown"
          )
      )
    ),
  ];

  // =========================
  // PROCESS DATA
  // =========================

  const processDashboardData =
    async (parsedData: DataRow[]) => {

      const columns =
        Object.keys(
          parsedData[0] || {}
        );

      const salesColumn =
        detectColumn(columns, [
          "sales",
          "revenue",
          "amount",
        ]) || "Sales";

      const profitColumn =
        detectColumn(columns, [
          "profit",
          "income",
        ]) || "Profit";

      const quantityColumn =
        detectColumn(columns, [
          "quantity",
          "qty",
          "units",
        ]) || "Quantity";

      const categoryColumn =
        detectColumn(columns, [
          "category",
          "segment",
        ]) || "Category";

      const regionColumn =
        detectColumn(columns, [
          "region",
          "country",
          "state",
        ]) || "Region";

      // =========================
      // FILTERED DATA
      // =========================

      const filteredData =
        parsedData.filter(
          (row) => {

            const regionMatch =
              selectedRegion === "All" ||
              row[regionColumn] ===
                selectedRegion;

            const categoryMatch =
              selectedCategory ===
                "All" ||
              row[
                categoryColumn
              ] ===
                selectedCategory;

            const searchMatch =
              Object.values(row)
                .join(" ")
                .toLowerCase()
                .includes(
                  searchQuery.toLowerCase()
                );

            const rowDate =
              row.OrderDate ||
              row.Date ||
              row.date;

            let dateMatch = true;

            if (
              startDate &&
              endDate &&
              rowDate
            ) {

              const currentDate =
                new Date(String(rowDate));

              const start =
                new Date(startDate);

              const end =
                new Date(endDate);

              dateMatch =
                currentDate >= start &&
                currentDate <= end;
            }

            return (
              regionMatch &&
              categoryMatch &&
              searchMatch &&
              dateMatch
            );
          }
        );

      setTableData(filteredData);

      // =========================
      // KPI
      // =========================

      const salesData =
        filteredData.map(
          (row) =>
            Number(
              row[salesColumn] || 0
            )
        );

      const totalSales =
        salesData.reduce(
          (acc, curr) =>
            acc + curr,
          0
        );

      const totalOrders =
        filteredData.length;

      const averageSales =
        totalOrders > 0
          ? totalSales /
            totalOrders
          : 0;

      setKpis({
        totalSales,
        totalOrders,
        averageSales,
      });

      // =========================
      // PROFIT MARGIN
      // =========================

      const totalProfit =
        filteredData.reduce(
          (
            acc: number,
            row
          ) => {

            return (
              acc +
              Number(
                row[
                  profitColumn
                ] || 0
              )
            );
          },
          0
        );

      const margin =
        totalSales > 0
          ? (
              totalProfit /
              totalSales
            ) *
            100
          : 0;

      setProfitMargin(margin);

      // =========================
      // CATEGORY CHART
      // =========================

      const groupedData:
        Record<
          string,
          {
            sales: number;
            profit: number;
            quantity: number;
          }
        > = {};

      filteredData.forEach(
        (row) => {

          const category =
            String(
              row[
                categoryColumn
              ] || "Unknown"
            );

          if (
            !groupedData[
              category
            ]
          ) {
            groupedData[
              category
            ] = {
              sales: 0,
              profit: 0,
              quantity: 0,
            };
          }

          groupedData[
            category
          ].sales +=
            Number(
              row[
                salesColumn
              ] || 0
            );

          groupedData[
            category
          ].profit +=
            Number(
              row[
                profitColumn
              ] || 0
            );

          groupedData[
            category
          ].quantity +=
            Number(
              row[
                quantityColumn
              ] || 0
            );
        }
      );

      const formattedChartData =
        Object.entries(
          groupedData
        ).map(
          ([name, totals]) => ({
            name,
            sales: totals.sales,
            profit: totals.profit,
            quantity: totals.quantity,
          })
        );

      setChartData(
        formattedChartData
      );

      // =========================
      // TREND DATA
      // =========================

      const monthlyData:
        Record<
          string,
          number
        > = {};

      filteredData.forEach(
        (row) => {

          const rawDate =
            row.OrderDate ||
            row.Date ||
            row.date;

          if (!rawDate) return;

          const date =
            new Date(String(rawDate));

          const month =
            date.toLocaleString(
              "default",
              {
                month: "short",
              }
            );

          const sales =
            Number(
              row[
                salesColumn
              ] || 0
            );

          if (
            !monthlyData[
              month
            ]
          ) {
            monthlyData[
              month
            ] = 0;
          }

          monthlyData[
            month
          ] += sales;
        }
      );

      const formattedTrendData =
        Object.entries(
          monthlyData
        ).map(
          ([month, sales]) => ({
            month,
            sales,
          })
        );

      setTrendData(
        formattedTrendData
      );

      // =========================
      // GROWTH RATE
      // =========================

      if (
        formattedTrendData.length >=
        2
      ) {

        const latest =
          formattedTrendData[
            formattedTrendData.length -
              1
          ]?.sales || 0;

        const previous =
          formattedTrendData[
            formattedTrendData.length -
              2
          ]?.sales || 0;

        const growth =
          previous > 0
            ? (
                (
                  latest -
                  previous
                ) /
                previous
              ) *
              100
            : 0;

        setGrowthRate(growth);
      }

      // =========================
      // TOP PRODUCTS
      // =========================

      const productData:
        Record<
          string,
          number
        > = {};

      filteredData.forEach(
        (row) => {

          const product =
            String(
              row.Product ||
              row[
                "Product Name"
              ] ||
              "Unknown"
            );

          const sales =
            Number(
              row[
                salesColumn
              ] || 0
            );

          if (
            !productData[
              product
            ]
          ) {
            productData[
              product
            ] = 0;
          }

          productData[
            product
          ] += sales;
        }
      );

      const formattedProducts =
        Object.entries(
          productData
        )
          .map(
            ([name, sales]) => ({
              name,
              sales,
            })
          )
          .sort(
            (a, b) =>
              b.sales - a.sales
          )
          .slice(0, 10);

      setTopProducts(
        formattedProducts
      );

      // =========================
      // TOP CUSTOMERS
      // =========================

      const customerData:
        Record<
          string,
          number
        > = {};

      filteredData.forEach(
        (row) => {

          const customer =
            String(
              row.Customer ||
              row[
                "Customer Name"
              ] ||
              "Unknown"
            );

          const sales =
            Number(
              row[
                salesColumn
              ] || 0
            );

          if (
            !customerData[
              customer
            ]
          ) {
            customerData[
              customer
            ] = 0;
          }

          customerData[
            customer
          ] += sales;
        }
      );

      const formattedCustomers =
        Object.entries(
          customerData
        )
          .map(
            ([name, sales]) => ({
              name,
              sales,
            })
          )
          .sort(
            (a, b) =>
              b.sales - a.sales
          )
          .slice(0, 5);

      setTopCustomers(
        formattedCustomers
      );

      // =========================
      // REGION CHART
      // =========================

      const regionData:
        Record<
          string,
          number
        > = {};

      filteredData.forEach(
        (row) => {

          const region =
            String(
              row[
                regionColumn
              ] || "Unknown"
            );

          const sales =
            Number(
              row[
                salesColumn
              ] || 0
            );

          if (
            !regionData[
              region
            ]
          ) {
            regionData[
              region
            ] = 0;
          }

          regionData[
            region
          ] += sales;
        }
      );

      const formattedRegionData =
        Object.entries(
          regionData
        ).map(
          ([name, sales]) => ({
            name,
            sales,
          })
        );

      setRegionChartData(
        formattedRegionData
      );
    };

  // =========================
  // FILE UPLOAD
  // =========================

  const handleFileUpload =
    async (
      e: React.ChangeEvent<HTMLInputElement>
    ) => {

      try {

        setLoading(true);

        const selectedFile =
          e.target
            .files?.[0];

        if (
          !selectedFile
        )
          return;

        setFile(
          selectedFile
        );

        const parsedData =
          await parseExcelFile(
            selectedFile
          );

        setAllData(
          parsedData
        );

        await processDashboardData(
          parsedData
        );

      } catch (error) {

        console.error(
          error
        );

      } finally {

        setLoading(false);
      }
    };

  // =========================
  // EXPORT CSV
  // =========================

  const exportCSV =
    () => {

      if (
        tableData.length === 0
      )
        return;

      const headers =
        Object.keys(
          tableData[0]
        ).join(",");

      const rows =
        tableData.map(
          (row) =>
            Object.values(
              row
            ).join(",")
        );

      const csvContent =
        [
          headers,
          ...rows,
        ].join("\n");

      const blob =
        new Blob(
          [csvContent],
          {
            type:
              "text/csv;charset=utf-8;",
          }
        );

      saveAs(
        blob,
        "dashboard-data.csv"
      );
    };

  // =========================
  // EXPORT PDF
  // =========================

  const exportPDF =
    async () => {

      if (
        !dashboardRef.current
      )
        return;

      const canvas =
        await html2canvas(
          dashboardRef.current
        );

      const imgData =
        canvas.toDataURL(
          "image/png"
        );

      const pdf =
        new jsPDF(
          "p",
          "mm",
          "a4"
        );

      const pdfWidth =
        pdf.internal.pageSize.getWidth();

      const pdfHeight =
        (canvas.height *
          pdfWidth) /
        canvas.width;

      pdf.addImage(
        imgData,
        "PNG",
        0,
        0,
        pdfWidth,
        pdfHeight
      );

      pdf.save(
        "dashboard.pdf"
      );
    };

  // =========================
  // EXPORT EXCEL
  // =========================

  const exportExcel =
    () => {

      const worksheet =
        XLSX.utils.json_to_sheet(
          tableData
        );

      const workbook =
        XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Dashboard"
      );

      XLSX.writeFile(
        workbook,
        "dashboard.xlsx"
      );
    };

  // =========================
  // SORTING
  // =========================

  const sortedData =
    [...tableData].sort(
      (a, b) => {

        if (
          !sortColumn
        )
          return 0;

        const aValue =
          String(
            a[
              sortColumn
            ] ?? ""
          );

        const bValue =
          String(
            b[
              sortColumn
            ] ?? ""
          );

        if (
          sortDirection ===
          "asc"
        ) {

          return aValue >
            bValue
            ? 1
            : -1;

        } else {

          return aValue <
            bValue
            ? 1
            : -1;
        }
      }
    );

  const totalPages =
    Math.ceil(
      sortedData.length /
        rowsPerPage
    );

  const paginatedData =
    sortedData.slice(
      (currentPage - 1) *
        rowsPerPage,

      currentPage *
        rowsPerPage
    );

  // =========================
  // UI
  // =========================

  return (

    <div
      ref={
        dashboardRef
      }
      className="
        max-w-7xl
        mx-auto
        mt-16
      "
    >

      {/* Upload */}

      <label
        className="
          border-2 border-dashed
          rounded-3xl p-16
          flex flex-col items-center
          justify-center cursor-pointer
        "
      >

        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={
            handleFileUpload
          }
        />

        <div className="text-center space-y-4">

          <h2 className="text-2xl font-bold">
            Upload Dataset
          </h2>

          <p>
            CSV, XLSX or Excel
            files
          </p>

          {file && (
            <p>
              {file.name}
            </p>
          )}

          {loading && (
            <p>
              Processing...
            </p>
          )}

        </div>

      </label>

      {/* HEADER STATS */}

      <div
        className="
          flex flex-wrap gap-4
          justify-center mt-8
        "
      >

        <div className="border rounded-full px-6 py-3">
          {allData.length} Rows
        </div>

        <div className="border rounded-full px-6 py-3">
          {regions.length - 1} Regions
        </div>

        <div className="border rounded-full px-6 py-3">
          {categories.length - 1} Categories
        </div>

        <div className="border rounded-full px-6 py-3">
          {topProducts.length} Products
        </div>

      </div>

      {/* ACTIONS */}

      {tableData.length >
        0 && (

        <div className="flex gap-4 justify-end mt-10">

          <button
            onClick={
              exportCSV
            }
            className="
              bg-black text-white
              px-6 py-3 rounded-xl
            "
          >
            Export CSV
          </button>

          <button
            onClick={
              exportPDF
            }
            className="
              bg-blue-600 text-white
              px-6 py-3 rounded-xl
            "
          >
            Export PDF
          </button>

          <button
            onClick={
              exportExcel
            }
            className="
              bg-green-600 text-white
              px-6 py-3 rounded-xl
            "
          >
            Export Excel
          </button>

        </div>
      )}

      {/* FILTERS */}

      {allData.length >
        0 && (

        <div className="flex flex-wrap gap-4 mt-10">

          <input
            type="text"
            placeholder="Search..."
            value={
              searchQuery
            }
            onChange={async (
              e
            ) => {

              setSearchQuery(
                e.target.value
              );

              await processDashboardData(
                allData
              );
            }}
            className="
              border rounded-xl
              px-4 py-3
            "
          />

          <input
            type="date"
            value={startDate}
            onChange={async (
              e
            ) => {

              setStartDate(
                e.target.value
              );

              await processDashboardData(
                allData
              );
            }}
            className="
              border rounded-xl
              px-4 py-3
            "
          />

          <input
            type="date"
            value={endDate}
            onChange={async (
              e
            ) => {

              setEndDate(
                e.target.value
              );

              await processDashboardData(
                allData
              );
            }}
            className="
              border rounded-xl
              px-4 py-3
            "
          />

          <select
            value={
              selectedRegion
            }
            onChange={async (
              e
            ) => {

              setSelectedRegion(
                e.target.value
              );

              await processDashboardData(
                allData
              );
            }}
            className="
              border rounded-xl
              px-4 py-3
            "
          >

            {regions.map(
              (
                region
              ) => (

                <option
                  key={
                    region
                  }
                >
                  {region}
                </option>
              )
            )}

          </select>

          <select
            value={
              selectedCategory
            }
            onChange={async (
              e
            ) => {

              setSelectedCategory(
                e.target.value
              );

              await processDashboardData(
                allData
              );
            }}
            className="
              border rounded-xl
              px-4 py-3
            "
          >

            {categories.map(
              (
                category
              ) => (

                <option
                  key={
                    category
                  }
                >
                  {category}
                </option>
              )
            )}

          </select>

          <select
            value={
              selectedMetric
            }
            onChange={(e) =>
              setSelectedMetric(
                e.target.value
              )
            }
            className="
              border rounded-xl
              px-4 py-3
            "
          >

            <option value="sales">
              Sales
            </option>

            <option value="profit">
              Profit
            </option>

            <option value="quantity">
              Quantity
            </option>

          </select>

        </div>
      )}

      {/* KPI */}

      {kpis.totalOrders >
        0 && (

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mt-10">

          <div className="border rounded-3xl p-6">

            <p>Total Sales</p>

            <h3 className="text-3xl font-bold mt-2">

              $
              {kpis.totalSales.toFixed(
                2
              )}

            </h3>

          </div>

          <div className="border rounded-3xl p-6">

            <p>Total Orders</p>

            <h3 className="text-3xl font-bold mt-2">

              {
                kpis.totalOrders
              }

            </h3>

          </div>

          <div className="border rounded-3xl p-6">

            <p>Average Sales</p>

            <h3 className="text-3xl font-bold mt-2">

              $
              {kpis.averageSales.toFixed(
                2
              )}

            </h3>

          </div>

          <div className="border rounded-3xl p-6">

            <p>Profit Margin</p>

            <h3 className="text-3xl font-bold mt-2">

              {profitMargin.toFixed(
                2
              )}
              %

            </h3>

          </div>

          <div className="border rounded-3xl p-6">

            <p>Monthly Growth</p>

            <h3 className="text-3xl font-bold mt-2">

              {growthRate.toFixed(
                2
              )}
              %

            </h3>

          </div>

        </div>
      )}

      {/* SUMMARY BAR */}

      <div
        className="
          grid grid-cols-2
          md:grid-cols-4
          gap-4 mt-10
        "
      >

        <div className="border rounded-2xl p-4">

          <p>Total Rows</p>

          <h3 className="text-2xl font-bold mt-2">

            {allData.length}

          </h3>

        </div>

        <div className="border rounded-2xl p-4">

          <p>Regions</p>

          <h3 className="text-2xl font-bold mt-2">

            {regions.length - 1}

          </h3>

        </div>

        <div className="border rounded-2xl p-4">

          <p>Categories</p>

          <h3 className="text-2xl font-bold mt-2">

            {categories.length - 1}

          </h3>

        </div>

        <div className="border rounded-2xl p-4">

          <p>Products</p>

          <h3 className="text-2xl font-bold mt-2">

            {topProducts.length}

          </h3>

        </div>

      </div>

      {/* CHARTS */}

      {chartData.length >
        0 && (

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">

          {/* BAR */}

          <div className="border rounded-3xl p-8">

            <h3 className="text-2xl font-bold mb-6">
              Sales by Category
            </h3>

            <div className="w-full h-[400px]">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={
                    chartData
                  }
                  onClick={(
                    data: ChartClickState
                  ) => {

                    if (
                      data &&
                      data.activeLabel
                    ) {

                      setSelectedChartItem(
                        String(data.activeLabel)
                      );
                    }
                  }}
                >

                  <XAxis dataKey="name" />

                  <YAxis />

                  <Tooltip />

                  <Bar
                    dataKey={
                      selectedMetric
                    }
                    radius={[
                      8,
                      8,
                      0,
                      0,
                    ]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>

          {/* PIE */}

          <div className="border rounded-3xl p-8">

            <h3 className="text-2xl font-bold mb-6">
              Category Distribution
            </h3>

            <div className="w-full h-[400px]">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <PieChart>

                  <Pie
                    data={
                      chartData
                    }
                    dataKey={
                      selectedMetric
                    }
                    nameKey="name"
                    outerRadius={
                      140
                    }
                    label
                  >

                    {chartData.map(
                      (
                        _,
                        index
                      ) => (

                        <Cell
                          key={
                            index
                          }
                          fill={
                            COLORS[
                              index %
                                COLORS.length
                            ]
                          }
                        />
                      )
                    )}

                  </Pie>

                  <Tooltip />

                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            </div>

          </div>

        </div>
      )}

      {/* TREND */}

      {trendData.length >
        0 && (

        <div className="mt-10 border rounded-3xl p-8">

          <h3 className="text-2xl font-bold mb-6">
            Monthly Sales Trend
          </h3>

          <div className="w-full h-[400px]">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <LineChart
                data={
                  trendData
                }
              >

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="month" />

                <YAxis />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#2563eb"
                  strokeWidth={
                    3
                  }
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        </div>
      )}

      {/* REGION CHART */}

      {regionChartData.length >
        0 && (

        <div className="mt-10 border rounded-3xl p-8">

          <h3 className="text-2xl font-bold mb-6">
            Regional Performance
          </h3>

          <div className="w-full h-[400px]">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <BarChart
                data={
                  regionChartData
                }
              >

                <XAxis dataKey="name" />

                <YAxis />

                <Tooltip />

                <Bar dataKey="sales" />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>
      )}

      {/* TOP PRODUCTS */}

      {topProducts.length >
        0 && (

        <div className="mt-10 border rounded-3xl p-8">

          <h3 className="text-2xl font-bold mb-6">
            Top Products
          </h3>

          <table className="w-full border-collapse">

            <thead>

              <tr>

                <th className="border p-3 text-left">
                  Rank
                </th>

                <th className="border p-3 text-left">
                  Product
                </th>

                <th className="border p-3 text-left">
                  Sales
                </th>

              </tr>

            </thead>

            <tbody>

              {topProducts.map(
                (
                  product,
                  index
                ) => (

                  <tr
                    key={
                      index
                    }
                  >

                    <td className="border p-3">
                      #
                      {index + 1}
                    </td>

                    <td className="border p-3">
                      {
                        product.name
                      }
                    </td>

                    <td className="border p-3">
                      $
                      {product.sales.toFixed(
                        2
                      )}
                    </td>

                  </tr>
                )
              )}

            </tbody>

          </table>

        </div>
      )}

      {/* TOP CUSTOMERS */}

      {topCustomers.length >
        0 && (

        <div className="mt-10 border rounded-3xl p-8">

          <h3 className="text-2xl font-bold mb-6">
            Top Customers
          </h3>

          <div className="space-y-4">

            {topCustomers.map(
              (
                customer,
                index
              ) => (

                <div
                  key={index}
                  className="
                    flex justify-between
                    border rounded-2xl
                    p-4
                  "
                >

                  <p>
                    #
                    {index + 1}
                    {" "}
                    {customer.name}
                  </p>

                  <p>
                    $
                    {customer.sales.toFixed(
                      2
                    )}
                  </p>

                </div>
              )
            )}

          </div>

        </div>
      )}

      {/* DRILLDOWN */}

      {selectedChartItem && (

        <div className="mt-10 border rounded-3xl p-8">

          <h3 className="text-2xl font-bold mb-6">

            Drill Down:
            {" "}
            {selectedChartItem}

          </h3>

          <div className="space-y-3">

            {allData
              .filter(
                (row) =>
                  row.Category ===
                  selectedChartItem
              )
              .slice(0, 10)
              .map(
                (
                  row,
                  index
                ) => (

                  <div
                    key={index}
                    className="
                      border rounded-xl
                      p-4
                    "
                  >

                    {JSON.stringify(
                      row
                    )}

                  </div>
                )
              )}

          </div>

        </div>
      )}

      {/* TABLE */}

      {tableData.length >
        0 && (

        <div className="mt-10 border rounded-3xl p-8 overflow-auto">

          <h3 className="text-2xl font-bold mb-6">
            Dataset Preview
          </h3>

          <table className="w-full border-collapse">

            <thead>

              <tr>

                {Object.keys(
                  tableData[0]
                ).map(
                  (
                    key
                  ) => (

                    <th
                      key={
                        key
                      }
                      onClick={() => {

                        if (
                          sortColumn ===
                          key
                        ) {

                          setSortDirection(
                            sortDirection ===
                              "asc"
                              ? "desc"
                              : "asc"
                          );

                        } else {

                          setSortColumn(
                            key
                          );

                          setSortDirection(
                            "asc"
                          );
                        }
                      }}
                      className="
                        border p-3
                        text-left
                        cursor-pointer
                      "
                    >

                      {key}

                      {sortColumn ===
                        key &&
                        (
                          sortDirection ===
                          "asc"
                        )
                          ? " ↑"
                          : " ↓"}

                    </th>
                  )
                )}

              </tr>

            </thead>

            <tbody>

              {paginatedData.map(
                (
                  row,
                  index
                ) => (

                  <tr
                    key={
                      index
                    }
                  >

                    {Object.values(
                      row
                    ).map(
                      (
                        value,
                        i
                      ) => (

                        <td
                          key={
                            i
                          }
                          className="
                            border p-3
                          "
                        >

                          {String(
                            value
                          )}

                        </td>
                      )
                    )}

                  </tr>
                )
              )}

            </tbody>

          </table>

          {/* PAGINATION */}

          <div className="flex items-center justify-between mt-6">

            <button
              onClick={() =>
                setCurrentPage(
                  (prev) =>
                    Math.max(
                      prev - 1,
                      1
                    )
                )
              }
              className="
                border rounded-xl
                px-4 py-2
              "
            >
              Previous
            </button>

            <p>
              Page {currentPage}
              {" "}
              of
              {" "}
              {totalPages}
            </p>

            <button
              onClick={() =>
                setCurrentPage(
                  (prev) =>
                    Math.min(
                      prev + 1,
                      totalPages
                    )
                )
              }
              className="
                border rounded-xl
                px-4 py-2
              "
            >
              Next
            </button>

          </div>

        </div>
      )}

    </div>
  );
}
