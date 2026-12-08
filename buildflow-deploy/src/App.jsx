import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LayoutDashboard, Building2, Users, Wallet, Receipt, TrendingUp, Package,
  Droplets, HardHat, ClipboardList, UserCheck, Grid, KeyRound, UserCircle,
  Landmark, CheckSquare, FileSpreadsheet, AlertCircle, Wrench, BarChart3,
  Bell, Settings, Search, Plus, RotateCcw, Download, ChevronRight, ChevronDown,
  Menu, X, CheckCircle2, Clock, AlertTriangle, ArrowUpRight, ArrowDownRight,
  IndianRupee, Calendar, Phone, Mail, FileText, ShieldCheck, Sparkles, Filter,
  Eye, Edit3, Trash2, Check, XCircle, Building, Layers, Truck, Award, Info,
  ExternalLink, MessageSquare, HelpCircle, LogOut, RefreshCw, Printer
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend, LineChart, Line,
  ComposedChart
} from 'recharts';

// ============================================================================
// 1. UTILITIES & INDIAN FINANCIAL FORMATTING (Asia/Kolkata, INR)
// ============================================================================

const formatINR = (amount, compact = false) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  const num = Number(amount);
  const absNum = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (compact) {
    if (absNum >= 10000000) return `${sign}₹${(absNum / 10000000).toFixed(2)} Cr`;
    if (absNum >= 100000) return `${sign}₹${(absNum / 100000).toFixed(2)} L`;
    if (absNum >= 1000) return `${sign}₹${(absNum / 1000).toFixed(1)} K`;
  }

  return `${sign}₹${absNum.toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

const TODAY_ISO = '2026-12-06';

const daysBetween = (date1Str, date2Str) => {
  const d1 = new Date(date1Str);
  const d2 = new Date(date2Str);
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
};

const exportToCSV = (filename, rows) => {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map(row =>
      headers.map(h => {
        const val = row[h] === null || row[h] === undefined ? '' : String(row[h]);
        return `"${val.replace(/"/g, '""')}"`;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `${filename}_${TODAY_ISO}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// ============================================================================
// 2. SYNTHETIC DEMO DATASET (MUMBAI METROPOLITAN REGION - FICTIONAL DEMO DATA)
// ============================================================================

const INITIAL_DEMO_STATE = {
  meta: {
    version: '1.0.0',
    lastReset: '06 Dec 2026, 09:00 AM IST',
    demoNotice: 'Fictional Demo Data — Illustrative MMR Real Estate Projects'
  },
  projects: [
    {
      id: 'PRJ-01',
      name: 'Greenview Residency',
      location: 'Badlapur West, Thane Dist., Maharashtra',
      shortLocation: 'Badlapur, MH',
      type: 'Residential Apartment Complex',
      status: 'Under Construction',
      stage: 'RCC 9th Slab & Brickwork',
      towers: 2,
      totalUnits: 96,
      progress: 58,
      budget: 120000000, // ₹12.00 Cr
      reraId: 'P51700099101 (Demo)',
      expectedCompletion: '2027-09-30',
      siteEngineer: 'Er. Siddharth Joshi',
    },
    {
      id: 'PRJ-02',
      name: 'Urban Heights',
      location: 'Khadakpada, Kalyan West, Maharashtra',
      shortLocation: 'Kalyan, MH',
      type: 'Premium Residential Towers',
      status: 'Under Construction',
      stage: 'Plinth & 3rd Floor Slab',
      towers: 1,
      totalUnits: 72,
      progress: 32,
      budget: 80000000, // ₹8.00 Cr
      reraId: 'P51700099204 (Demo)',
      expectedCompletion: '2028-03-31',
      siteEngineer: 'Er. Pranav Deshmukh',
    },
    {
      id: 'PRJ-03',
      name: 'Lakefront Enclave',
      location: 'Palava Road, Dombivli East, Maharashtra',
      shortLocation: 'Dombivli, MH',
      type: 'Gated Residential Society',
      status: 'Possession & Society Handover',
      stage: 'OC Received & Society Handover',
      towers: 2,
      totalUnits: 120,
      progress: 98,
      budget: 145000000, // ₹14.50 Cr
      reraId: 'P51700088412 (Demo)',
      expectedCompletion: '2026-10-15',
      siteEngineer: 'Er. Vikram Kulkarni',
    }
  ],

  partners: [
    {
      id: 'PRT-01',
      name: 'Rajeshwar Buildcon Pvt Ltd (Managing Partner)',
      role: 'Managing Partner',
      phone: '+91 98201 44110',
      email: 'rajesh@buildflow-demo.in',
      committedCapital: 60000000, // ₹6 Cr
      equitySharePct: 50,
      profitSharePct: 55, // Operational sweat equity +5%
      loanBalance: 4500000,
    },
    {
      id: 'PRT-02',
      name: 'Maheshwari Capital Ventures',
      role: 'Financial Partner',
      phone: '+91 98211 77220',
      email: 'arvind.m@buildflow-demo.in',
      committedCapital: 40000000, // ₹4 Cr
      equitySharePct: 30,
      profitSharePct: 27,
      loanBalance: 2000000,
    },
    {
      id: 'PRT-03',
      name: 'Suresh & Sons Infra LLP',
      role: 'Land & Strategic Partner',
      phone: '+91 98192 88330',
      email: 'suresh.patil@buildflow-demo.in',
      committedCapital: 25000000, // ₹2.5 Cr
      equitySharePct: 20,
      profitSharePct: 18,
      loanBalance: 0,
    }
  ],

  partnerTransactions: [
    { id: 'PTX-101', partnerId: 'PRT-01', projectId: 'PRJ-01', type: 'Contribution', amount: 35000000, date: '2026-01-15', mode: 'RTGS', refNo: 'HDFCR520260115881', notes: 'Initial land & approval tranche', proofAttached: true },
    { id: 'PTX-102', partnerId: 'PRT-02', projectId: 'PRJ-01', type: 'Contribution', amount: 25000000, date: '2026-02-10', mode: 'RTGS', refNo: 'ICICR520260210442', notes: 'RCC superstructure capital', proofAttached: true },
    { id: 'PTX-103', partnerId: 'PRT-03', projectId: 'PRJ-02', type: 'Contribution', amount: 18000000, date: '2026-03-05', mode: 'NEFT', refNo: 'SBIN20260305991', notes: 'Kalyan site mobilization', proofAttached: true },
    { id: 'PTX-104', partnerId: 'PRT-01', projectId: 'PRJ-02', type: 'Contribution', amount: 15000000, date: '2026-06-18', mode: 'RTGS', refNo: 'HDFCR520260618229', notes: 'Tranche 2 capital infusion', proofAttached: true },
    { id: 'PTX-105', partnerId: 'PRT-02', projectId: 'PRJ-01', type: 'Contribution', amount: 10000000, date: '2026-08-22', mode: 'RTGS', refNo: 'ICICR520260822714', notes: 'Tranche 2 capital call', proofAttached: true },
    { id: 'PTX-106', partnerId: 'PRT-01', projectId: 'PRJ-01', type: 'Partner Loan', amount: 4500000, date: '2026-10-04', mode: 'RTGS', refNo: 'HDFCR520261004610', notes: 'Short-term working capital bridge @ 10% p.a.', proofAttached: true },
    { id: 'PTX-107', partnerId: 'PRT-03', projectId: 'PRJ-01', type: 'Withdrawal', amount: 2000000, date: '2026-11-12', mode: 'RTGS', refNo: 'HDFCR520261112119', notes: 'Approved interim profit draw', proofAttached: true },
  ],

  suppliers: [
    { id: 'SUP-01', name: 'Shreeji Steel & TMT Traders', category: 'Steel', gstin: '27AAACS4921K1Z5', contact: 'Ramesh Agarwal', phone: '+91 98204 11223', creditDays: 30, interestRatePa: 18, bank: 'Axis Bank - Bhiwandi' },
    { id: 'SUP-02', name: 'UltraBuild Cement Distributors', category: 'Cement', gstin: '27AABCU8812M1Z9', contact: 'Nitin Sawant', phone: '+91 98215 33445', creditDays: 30, interestRatePa: 15, bank: 'HDFC Bank - Kalyan' },
    { id: 'SUP-03', name: 'Kalyan ReadyMix Concrete (RMC)', category: 'RMC', gstin: '27AADCK7120P1Z2', contact: 'Vikrant Mhatre', phone: '+91 98672 55667', creditDays: 21, interestRatePa: 18, bank: 'ICICI Bank - Kalyan' },
    { id: 'SUP-04', name: 'Sahyadri Sand & Aggregates', category: 'Sand and aggregates', gstin: '27AAFCS3390R1Z8', contact: 'Ganesh Bhoir', phone: '+91 97654 77889', creditDays: 30, interestRatePa: 12, bank: 'SBI - Badlapur' },
    { id: 'SUP-05', name: 'Varsha Water Tanker Services', category: 'Water tankers', gstin: '27AAGCV9921L1Z1', contact: 'Sandeep Patil', phone: '+91 98921 99001', creditDays: 15, interestRatePa: 12, bank: 'Bank of Maharashtra - Badlapur' },
  ],

  supplierInvoices: [
    {
      id: 'INV-2026-084',
      supplierId: 'SUP-01',
      projectId: 'PRJ-01',
      category: 'Steel',
      invoiceNo: 'SST/26-27/0419',
      invoiceDate: '2026-10-18',
      creditDays: 30,
      dueDate: '2026-11-17', // 19 days overdue as of 06 Dec 2026!
      totalAmount: 1480000,
      paidAmount: 480000,
      interestRatePa: 18,
      description: 'Fe-550D TMT Bars (8mm, 12mm, 16mm, 20mm) — 24 MT for Tower A Slab',
      payments: [
        { id: 'PAY-01', date: '2026-11-05', amount: 480000, mode: 'RTGS', ref: 'UTR88291044', notes: 'Part payment on delivery verification' }
      ]
    },
    {
      id: 'INV-2026-091',
      supplierId: 'SUP-02',
      projectId: 'PRJ-01',
      category: 'Cement',
      invoiceNo: 'UBC/26-27/1108',
      invoiceDate: '2026-11-09',
      creditDays: 30,
      dueDate: '2026-12-09', // Due in 3 days!
      totalAmount: 640000,
      paidAmount: 0,
      interestRatePa: 15,
      description: 'UltraTech OPC 53 Grade — 1,600 Bags @ ₹400/bag incl. GST',
      payments: []
    },
    {
      id: 'INV-2026-095',
      supplierId: 'SUP-03',
      projectId: 'PRJ-02',
      category: 'RMC',
      invoiceNo: 'KRMC/26-27/0772',
      invoiceDate: '2026-11-20',
      creditDays: 21,
      dueDate: '2026-12-11',
      totalAmount: 920000,
      paidAmount: 300000,
      interestRatePa: 18,
      description: 'M30 Grade Ready Mix Concrete — 185 Cu.M for Podium Slab',
      payments: [
        { id: 'PAY-02', date: '2026-11-25', amount: 300000, mode: 'NEFT', ref: 'UTR99301821', notes: 'Advance against PO' }
      ]
    },
    {
      id: 'INV-2026-098',
      supplierId: 'SUP-04',
      projectId: 'PRJ-01',
      category: 'Sand and aggregates',
      invoiceNo: 'SSA/26-27/0294',
      invoiceDate: '2026-11-24',
      creditDays: 30,
      dueDate: '2026-12-24',
      totalAmount: 385000,
      paidAmount: 0,
      interestRatePa: 12,
      description: 'Crushed Sand (M-Sand) & 20mm Metal Aggregates — 42 Brass',
      payments: []
    },
    {
      id: 'INV-2026-076',
      supplierId: 'SUP-02',
      projectId: 'PRJ-03',
      category: 'Cement',
      invoiceNo: 'UBC/26-27/0912',
      invoiceDate: '2026-10-01',
      creditDays: 30,
      dueDate: '2026-10-31',
      totalAmount: 420000,
      paidAmount: 420000,
      interestRatePa: 15,
      description: 'PPC Cement 1,100 bags for external plastering & compound wall',
      payments: [
        { id: 'PAY-03', date: '2026-10-29', amount: 420000, mode: 'RTGS', ref: 'UTR77410092', notes: 'Full settlement before due date' }
      ]
    }
  ],

  expenses: [
    { id: 'EXP-501', projectId: 'PRJ-01', date: '2026-11-05', category: 'Steel', vendor: 'Shreeji Steel & TMT Traders', description: 'Part payment INV-2026-084', amount: 480000, status: 'Paid', mode: 'RTGS', linkedInvoiceId: 'INV-2026-084' },
    { id: 'EXP-502', projectId: 'PRJ-01', date: '2026-11-18', category: 'Contractors', vendor: 'Morya RCC & Shuttering Works', description: 'RA Bill #08 — 8th Floor Slab Shuttering & Bar Bending', amount: 1150000, status: 'Paid', mode: 'RTGS', linkedInvoiceId: null },
    { id: 'EXP-503', projectId: 'PRJ-01', date: '2026-11-25', category: 'Labour', vendor: 'Direct Site Muster Roll', description: 'Nov Fortnight Skilled & Unskilled Wages (48 workers)', amount: 412000, status: 'Paid', mode: 'Bank Transfer', linkedInvoiceId: null },
    { id: 'EXP-504', projectId: 'PRJ-02', date: '2026-11-25', category: 'RMC', vendor: 'Kalyan ReadyMix Concrete (RMC)', description: 'Advance against M30 RMC supply', amount: 300000, status: 'Paid', mode: 'NEFT', linkedInvoiceId: 'INV-2026-095' },
    { id: 'EXP-505', projectId: 'PRJ-01', date: '2026-12-01', category: 'Machinery rental', vendor: 'Konkan Crane & Hoist Rentals', description: 'Tower Crane & Passenger Hoist Monthly Rent (Nov 2026)', amount: 185000, status: 'Approved', mode: 'Cheque', linkedInvoiceId: null },
    { id: 'EXP-506', projectId: 'PRJ-02', date: '2026-12-02', category: 'Legal and approvals', vendor: 'KDMC / Town Planning Liaison', description: 'Plinth Completion Certificate & Fire NOC Scrutiny Fees', amount: 340000, status: 'Paid', mode: 'Online Challan', linkedInvoiceId: null },
    { id: 'EXP-507', projectId: 'PRJ-01', date: '2026-12-04', category: 'Water tankers', vendor: 'Varsha Water Tanker Services', description: 'Curing & Batching Water Supply (18 Tankers)', amount: 27000, status: 'Pending', mode: 'UPI / NEFT', linkedInvoiceId: null },
    { id: 'EXP-508', projectId: 'PRJ-03', date: '2026-12-03', category: 'Electricity', vendor: 'MSEDCL Commercial', description: 'Common Area & Lift Testing Power Bill', amount: 64500, status: 'Paid', mode: 'Auto-Debit', linkedInvoiceId: null },
    { id: 'EXP-509', projectId: 'PRJ-01', date: '2026-12-05', category: 'Electricity', vendor: 'MSEDCL Temporary Site Meter', description: 'Site construction power bill Nov 2026', amount: 48200, status: 'Approved', mode: 'NEFT', linkedInvoiceId: null },
    { id: 'EXP-510', projectId: 'PRJ-02', date: '2026-12-05', category: 'Sand and aggregates', vendor: 'Sahyadri Sand & Aggregates', description: 'Backfilling & Soling Stone 25 Brass', amount: 162500, status: 'Pending', mode: 'RTGS', linkedInvoiceId: null },
  ],

  cementInventory: {
    reorderLevel: 350, // bags
    openingStock: 420,
    physicalVerifiedStock: 315, // Slightly below reorder level to trigger realistic alert!
    lastVerificationDate: '2026-12-05',
    purchaseOrders: [
      { id: 'PO-CEM-041', projectId: 'PRJ-01', supplier: 'UltraBuild Cement Distributors', brand: 'UltraTech OPC 53', orderedBags: 600, receivedBags: 400, ratePerBag: 400, status: 'Partially Delivered', date: '2026-12-02' },
      { id: 'PO-CEM-042', projectId: 'PRJ-02', supplier: 'UltraBuild Cement Distributors', brand: 'Ambuja PPC', orderedBags: 500, receivedBags: 500, ratePerBag: 385, status: 'Completed', date: '2026-11-28' }
    ],
    movements: [
      { id: 'CM-101', projectId: 'PRJ-01', date: '2026-11-29', type: 'GRN Receipt', refNo: 'GRN-2026-118', brand: 'UltraTech OPC 53', bags: 400, damagedBags: 4, contractorOrSupplier: 'UltraBuild Cement Distributors', activity: 'Tower A Godown Receipt', verifiedBy: 'Er. Siddharth Joshi' },
      { id: 'CM-102', projectId: 'PRJ-01', date: '2026-12-01', type: 'Site Issue', refNo: 'ISS-2026-304', brand: 'UltraTech OPC 53', bags: 185, damagedBags: 0, contractorOrSupplier: 'Morya RCC & Shuttering Works', activity: 'Tower A 9th Floor Columns & Beams', verifiedBy: 'Er. Siddharth Joshi' },
      { id: 'CM-103', projectId: 'PRJ-01', date: '2026-12-03', type: 'Site Issue', refNo: 'ISS-2026-309', brand: 'UltraTech OPC 53', bags: 160, damagedBags: 0, contractorOrSupplier: 'Omkar Masonry Contractors', activity: 'Tower B 5th Floor AAC Blockwork', verifiedBy: 'Er. Siddharth Joshi' },
      { id: 'CM-104', projectId: 'PRJ-01', date: '2026-12-05', type: 'Site Issue', refNo: 'ISS-2026-312', brand: 'UltraTech OPC 53', bags: 156, damagedBags: 0, contractorOrSupplier: 'Omkar Masonry Contractors', activity: 'Internal Plastering Wing A', verifiedBy: 'Er. Siddharth Joshi' },
    ]
  },

  waterTankers: [
    { id: 'WTK-901', projectId: 'PRJ-01', supplier: 'Varsha Water Tanker Services', vehicleNo: 'MH-05-DK-4821', capacityLiters: 10000, date: '2026-12-06', time: '08:30 AM', rate: 1500, status: 'Delivered', receivedLiters: 10000, verifiedBy: 'Er. Siddharth Joshi', proofNote: 'Gate Slip #4412 signed' },
    { id: 'WTK-902', projectId: 'PRJ-01', supplier: 'Varsha Water Tanker Services', vehicleNo: 'MH-05-EL-9104', capacityLiters: 10000, date: '2026-12-06', time: '11:15 AM', rate: 1500, status: 'Delivered', receivedLiters: 10000, verifiedBy: 'Er. Siddharth Joshi', proofNote: 'Gate Slip #4418 signed' },
    { id: 'WTK-903', projectId: 'PRJ-01', supplier: 'Varsha Water Tanker Services', vehicleNo: 'MH-05-DK-4821', capacityLiters: 10000, date: '2026-12-06', time: '04:00 PM', rate: 1500, status: 'Pending Verification', receivedLiters: 0, verifiedBy: '', proofNote: 'Arrived at Main Gate - Awaiting dipstick check' },
    { id: 'WTK-904', projectId: 'PRJ-02', supplier: 'Shree Ganesh Water Supply', vehicleNo: 'MH-05-CR-3319', capacityLiters: 12000, date: '2026-12-06', time: '01:45 PM', rate: 1750, status: 'Pending Verification', receivedLiters: 0, verifiedBy: '', proofNote: 'Dispatched from Kalyan plant' },
    { id: 'WTK-905', projectId: 'PRJ-01', supplier: 'Varsha Water Tanker Services', vehicleNo: 'MH-05-AJ-7720', capacityLiters: 10000, date: '2026-12-05', time: '03:20 PM', rate: 1500, status: 'Delivered', receivedLiters: 10000, verifiedBy: 'Er. Siddharth Joshi', proofNote: 'Curing tank #2 filled' },
  ],

  contractors: [
    {
      id: 'CNT-01',
      name: 'Morya RCC & Shuttering Works',
      trade: 'RCC Superstructure & Bar Bending',
      projectId: 'PRJ-01',
      workOrderNo: 'WO/GV/2026/01',
      contractValue: 28500000,
      completedPct: 62,
      billedAmount: 17670000,
      paidAmount: 15420000,
      retentionPct: 5,
      advanceBalance: 450000,
      pendingRaBill: 1366500,
      status: 'RA Bill #09 Pending Approval'
    },
    {
      id: 'CNT-02',
      name: 'Omkar Masonry & Plastering Co.',
      trade: 'AAC Blockwork & Internal/External Plaster',
      projectId: 'PRJ-01',
      workOrderNo: 'WO/GV/2026/04',
      contractValue: 14200000,
      completedPct: 45,
      billedAmount: 6390000,
      paidAmount: 5800000,
      retentionPct: 5,
      advanceBalance: 150000,
      pendingRaBill: 0,
      status: 'Active'
    },
    {
      id: 'CNT-03',
      name: 'Metro MEP & Firefighting Engineers',
      trade: 'Plumbing, Electrical & Fire Hydrant',
      projectId: 'PRJ-02',
      workOrderNo: 'WO/UH/2026/02',
      contractValue: 11800000,
      completedPct: 28,
      billedAmount: 3304000,
      paidAmount: 3000000,
      retentionPct: 5,
      advanceBalance: 200000,
      pendingRaBill: 138800,
      status: 'Active'
    }
  ],

  workers: [
    { id: 'WRK-01', name: 'Raju Yadav', category: 'Head Mason', projectId: 'PRJ-01', dailyWage: 950, presentToday: true, daysWorkedWeek: 6, advance: 2000 },
    { id: 'WRK-02', name: 'Santosh Kamble', category: 'Bar Bender', projectId: 'PRJ-01', dailyWage: 900, presentToday: true, daysWorkedWeek: 6, advance: 1500 },
    { id: 'WRK-03', name: 'Imran Shaikh', category: 'Carpenter / Shuttering', projectId: 'PRJ-01', dailyWage: 900, presentToday: true, daysWorkedWeek: 5, advance: 0 },
    { id: 'WRK-04', name: 'Sunita Waghmare', category: 'Helper (Unskilled)', projectId: 'PRJ-01', dailyWage: 600, presentToday: true, daysWorkedWeek: 6, advance: 500 },
    { id: 'WRK-05', name: 'Dinesh Chavan', category: 'Helper (Unskilled)', projectId: 'PRJ-01', dailyWage: 600, presentToday: false, daysWorkedWeek: 4, advance: 1000 },
    { id: 'WRK-06', name: 'Prakash Jadhav', category: 'Plumber Fitter', projectId: 'PRJ-02', dailyWage: 850, presentToday: true, daysWorkedWeek: 6, advance: 0 },
    { id: 'WRK-07', name: 'Mahesh Pawar', category: 'Electrician', projectId: 'PRJ-02', dailyWage: 850, presentToday: true, daysWorkedWeek: 5, advance: 1000 },
  ],

  dprReports: [
    {
      id: 'DPR-2026-1206',
      projectId: 'PRJ-01',
      date: '2026-12-06',
      engineer: 'Er. Siddharth Joshi',
      milestone: 'Tower A — 9th Floor Slab Reinforcement & Conduit Laying',
      activities: 'Completed 85% beam bottom shuttering for Tower A 9th slab; AAC block masonry continued on 5th floor Wing B.',
      workersCount: 54,
      cementConsumed: 110,
      tankersReceived: 2,
      issues: 'Minor delay in 16mm TMT bar unloading due to afternoon traffic on Badlapur highway.',
      status: 'Submitted'
    },
    {
      id: 'DPR-2026-1205',
      projectId: 'PRJ-02',
      date: '2026-12-05',
      engineer: 'Er. Pranav Deshmukh',
      milestone: '3rd Floor Slab Concrete Pour Preparation',
      activities: 'Column starter marking and reinforcement checking completed; electrical slab conduits laid for 301-306.',
      workersCount: 38,
      cementConsumed: 75,
      tankersReceived: 2,
      issues: 'None — on schedule.',
      status: 'Reviewed'
    }
  ],

  leads: [
    { id: 'LD-01', name: 'Dr. Aniket Kulkarni', phone: '+91 98203 61209', email: 'aniket.k@demo.in', source: '99acres / Portal', projectId: 'PRJ-01', interest: '2 BHK (685 sq.ft)', budget: 4800000, stage: 'Negotiation', executive: 'Pooja Nair', followUp: '2026-12-07', notes: 'Visited site with family; requesting floor rise waiver on 7th floor.' },
    { id: 'LD-02', name: 'Snehal & Rohan Deshpande', phone: '+91 98194 55210', email: 'rohan.d@demo.in', source: 'Channel Partner (Siddhi Realty)', projectId: 'PRJ-01', interest: '3 BHK (920 sq.ft)', budget: 6400000, stage: 'Site Visit', executive: 'Pooja Nair', followUp: '2026-12-06', notes: 'Scheduled Sunday evening site visit at 5:30 PM.' },
    { id: 'LD-03', name: 'Farhan Siddiqui', phone: '+91 97691 88432', email: 'farhan.s@demo.in', source: 'Walk-in / Hoarding', projectId: 'PRJ-02', interest: '2 BHK (740 sq.ft)', budget: 5900000, stage: 'Booking', executive: 'Amitabh Verma', followUp: '2026-12-06', notes: 'Token cheque readiness confirmed; KYC documents collected.' },
    { id: 'LD-04', name: 'Kavita Subramanian', phone: '+91 98210 33918', email: 'kavita.sub@demo.in', source: 'Referral', projectId: 'PRJ-01', interest: '1 BHK (465 sq.ft)', budget: 3350000, stage: 'Contacted', executive: 'Pooja Nair', followUp: '2026-12-08', notes: 'Looking for investment near Badlapur station.' },
    { id: 'LD-05', name: 'Nikhil Gokhale', phone: '+91 98331 72019', email: 'nikhil.g@demo.in', source: 'Meta Lead Ad', projectId: 'PRJ-02', interest: '2 BHK (740 sq.ft)', budget: 5850000, stage: 'New Lead', executive: 'Amitabh Verma', followUp: '2026-12-07', notes: 'Requested cost sheet & floor plan PDF.' },
  ],

  flats: [
    // Greenview Residency (PRJ-01) - Representative sample inventory across floors
    { id: 'FLT-GV-101', projectId: 'PRJ-01', tower: 'Tower A', floor: 1, unitNo: 'A-101', config: '1 BHK', carpetArea: 465, price: 3350000, status: 'Sold', customerId: 'CUST-01' },
    { id: 'FLT-GV-102', projectId: 'PRJ-01', tower: 'Tower A', floor: 1, unitNo: 'A-102', config: '2 BHK', carpetArea: 685, price: 4750000, status: 'Sold', customerId: 'CUST-02' },
    { id: 'FLT-GV-103', projectId: 'PRJ-01', tower: 'Tower A', floor: 1, unitNo: 'A-103', config: '2 BHK', carpetArea: 685, price: 4750000, status: 'Available', customerId: null },
    { id: 'FLT-GV-104', projectId: 'PRJ-01', tower: 'Tower A', floor: 1, unitNo: 'A-104', config: '1 BHK', carpetArea: 465, price: 3350000, status: 'Reserved', customerId: null },
    { id: 'FLT-GV-201', projectId: 'PRJ-01', tower: 'Tower A', floor: 2, unitNo: 'A-201', config: '2 BHK', carpetArea: 685, price: 4820000, status: 'Sold', customerId: 'CUST-03' },
    { id: 'FLT-GV-202', projectId: 'PRJ-01', tower: 'Tower A', floor: 2, unitNo: 'A-202', config: '3 BHK', carpetArea: 920, price: 6350000, status: 'Available', customerId: null },
    { id: 'FLT-GV-203', projectId: 'PRJ-01', tower: 'Tower A', floor: 2, unitNo: 'A-203', config: '2 BHK', carpetArea: 685, price: 4820000, status: 'Available', customerId: null },
    { id: 'FLT-GV-204', projectId: 'PRJ-01', tower: 'Tower A', floor: 2, unitNo: 'A-204', config: '1 BHK', carpetArea: 465, price: 3400000, status: 'Sold', customerId: 'CUST-04' },
    { id: 'FLT-GV-301', projectId: 'PRJ-01', tower: 'Tower A', floor: 3, unitNo: 'A-301', config: '3 BHK', carpetArea: 920, price: 6450000, status: 'Available', customerId: null },
    { id: 'FLT-GV-302', projectId: 'PRJ-01', tower: 'Tower A', floor: 3, unitNo: 'A-302', config: '2 BHK', carpetArea: 685, price: 4900000, status: 'Available', customerId: null },
    { id: 'FLT-GV-303', projectId: 'PRJ-01', tower: 'Tower A', floor: 3, unitNo: 'A-303', config: '2 BHK', carpetArea: 685, price: 4900000, status: 'Reserved', customerId: null },
    { id: 'FLT-GV-304', projectId: 'PRJ-01', tower: 'Tower A', floor: 3, unitNo: 'A-304', config: '1 BHK', carpetArea: 465, price: 3450000, status: 'Available', customerId: null },
    // Urban Heights (PRJ-02)
    { id: 'FLT-UH-401', projectId: 'PRJ-02', tower: 'Wing 1', floor: 4, unitNo: '1-401', config: '2 BHK', carpetArea: 740, price: 5850000, status: 'Available', customerId: null },
    { id: 'FLT-UH-402', projectId: 'PRJ-02', tower: 'Wing 1', floor: 4, unitNo: '1-402', config: '3 BHK', carpetArea: 1010, price: 7800000, status: 'Sold', customerId: 'CUST-05' },
    { id: 'FLT-UH-501', projectId: 'PRJ-02', tower: 'Wing 1', floor: 5, unitNo: '1-501', config: '2 BHK', carpetArea: 740, price: 5950000, status: 'Available', customerId: null },
    { id: 'FLT-UH-502', projectId: 'PRJ-02', tower: 'Wing 1', floor: 5, unitNo: '1-502', config: '2 BHK', carpetArea: 740, price: 5950000, status: 'Available', customerId: null },
    // Lakefront Enclave (PRJ-03) - Handover units
    { id: 'FLT-LE-101', projectId: 'PRJ-03', tower: 'Wing A', floor: 1, unitNo: 'A-101', config: '2 BHK', carpetArea: 710, price: 5400000, status: 'Sold', customerId: 'CUST-06' },
    { id: 'FLT-LE-102', projectId: 'PRJ-03', tower: 'Wing A', floor: 1, unitNo: 'A-102', config: '2 BHK', carpetArea: 710, price: 5400000, status: 'Sold', customerId: 'CUST-07' },
    { id: 'FLT-LE-201', projectId: 'PRJ-03', tower: 'Wing A', floor: 2, unitNo: 'A-201', config: '3 BHK', carpetArea: 960, price: 7200000, status: 'Sold', customerId: 'CUST-08' },
  ],

  customers: [
    {
      id: 'CUST-01',
      name: 'Vikramaditya & Meera Joshi',
      phone: '+91 98209 11002',
      email: 'vikram.joshi@demo-resident.in',
      pan: 'ABCDE1234F (Demo)',
      projectId: 'PRJ-01',
      flatId: 'FLT-GV-101',
      unitNo: 'A-101',
      bookingDate: '2026-03-14',
      agreementValue: 3350000,
      paidAmount: 2177500,
      kycStatus: 'Verified',
      agreementStatus: 'Registered',
      bankLoan: 'SBI Home Loans - Sanctioned',
      nextMilestone: '9th Floor Slab Completion',
      nextInstalmentAmount: 502500,
      nextDueDate: '2026-12-15',
      overdueAmount: 0,
      receipts: [
        { id: 'RCP-01', date: '2026-03-14', stage: 'Booking Token (10%)', amount: 335000, mode: 'Cheque' },
        { id: 'RCP-02', date: '2026-05-20', stage: 'Agreement & Plinth (25%)', amount: 837500, mode: 'RTGS' },
        { id: 'RCP-03', date: '2026-09-10', stage: '5th Slab Disbursement (30%)', amount: 1005000, mode: 'SBI Disbursement' },
      ]
    },
    {
      id: 'CUST-02',
      name: 'Prashant R. Sawant',
      phone: '+91 98670 44912',
      email: 'prashant.sawant@demo.in',
      pan: 'FGHIJ5678K (Demo)',
      projectId: 'PRJ-01',
      flatId: 'FLT-GV-102',
      unitNo: 'A-102',
      bookingDate: '2026-04-02',
      agreementValue: 4750000,
      paidAmount: 2612500,
      kycStatus: 'Verified',
      agreementStatus: 'Registered',
      bankLoan: 'HDFC Ltd',
      nextMilestone: '7th Slab Demand (Overdue)',
      nextInstalmentAmount: 475000,
      nextDueDate: '2026-11-28',
      overdueAmount: 475000,
      receipts: [
        { id: 'RCP-11', date: '2026-04-02', stage: 'Booking & Agreement (20%)', amount: 950000, mode: 'RTGS' },
        { id: 'RCP-12', date: '2026-08-14', stage: 'Plinth to 5th Slab (35%)', amount: 1662500, mode: 'HDFC Disbursement' },
      ]
    },
    {
      id: 'CUST-03',
      name: 'Neha & Siddhesh Kulkarni',
      phone: '+91 98214 77810',
      email: 'siddhesh.k@demo.in',
      pan: 'KLMNO9012L (Demo)',
      projectId: 'PRJ-01',
      flatId: 'FLT-GV-201',
      unitNo: 'A-201',
      bookingDate: '2026-06-19',
      agreementValue: 4820000,
      paidAmount: 2892000,
      kycStatus: 'Verified',
      agreementStatus: 'Registered',
      bankLoan: 'ICICI Bank',
      nextMilestone: '9th Slab Demand',
      nextInstalmentAmount: 482000,
      nextDueDate: '2026-12-20',
      overdueAmount: 0,
      receipts: [
        { id: 'RCP-21', date: '2026-06-19', stage: 'Booking & Plinth (30%)', amount: 1446000, mode: 'RTGS' },
        { id: 'RCP-22', date: '2026-10-08', stage: '6th Slab (30%)', amount: 1446000, mode: 'ICICI Disbursement' },
      ]
    },
    {
      id: 'CUST-06',
      name: 'Adv. Shrikant Gokhale (Resident Portal Demo)',
      phone: '+91 98201 90011',
      email: 'shrikant.g@lakefront-demo.in',
      pan: 'PQRST3456M (Demo)',
      projectId: 'PRJ-03',
      flatId: 'FLT-LE-101',
      unitNo: 'A-101',
      bookingDate: '2025-02-10',
      agreementValue: 5400000,
      paidAmount: 5400000,
      kycStatus: 'Verified',
      agreementStatus: 'Possession Handed Over',
      bankLoan: 'Self-Funded',
      nextMilestone: 'Possession Completed',
      nextInstalmentAmount: 0,
      nextDueDate: '—',
      overdueAmount: 0,
      receipts: [
        { id: 'RCP-61', date: '2026-09-25', stage: 'Final Possession & Corpus Settlement', amount: 5400000, mode: 'RTGS' },
      ]
    }
  ],

  society: {
    name: 'Lakefront Enclave Co-operative Housing Society (Proposed)',
    projectId: 'PRJ-03',
    registrationProposalNo: 'TNA/HSG/PROP/2026/8841 (Demo)',
    totalFlats: 120,
    occupiedFlats: 98,
    provisionalCommittee: [
      { role: 'Chief Promoter / Chairman', name: 'Adv. Shrikant Gokhale', flat: 'A-101', phone: '+91 98201 90011' },
      { role: 'Provisional Secretary', name: 'Dr. Vandana Patwardhan', flat: 'A-201', phone: '+91 98212 34099' },
      { role: 'Provisional Treasurer', name: 'Kiran Deshmukh', flat: 'B-304', phone: '+91 98671 22980' },
    ],
    handoverChecklist: [
      { id: 'HND-01', category: 'Statutory & Plans', item: 'KDMC Approved Building Plans & Occupancy Certificate (OC) Copy', owner: 'Builder Legal Team', dueDate: '2026-11-15', status: 'Completed', docName: 'KDMC_OC_Lakefront_2026.pdf' },
      { id: 'HND-02', category: 'Equipment & Lifts', item: 'KONE Passenger & Stretcher Lift Handover + 1-Yr Free AMC', owner: 'MEP Lead', dueDate: '2026-11-30', status: 'Completed', docName: 'KONE_Lift_Commissioning_Cert.pdf' },
      { id: 'HND-03', category: 'Fire & Safety', item: 'Fire Hydrant System Testing & CFO Final NOC Transfer', owner: 'Safety Consultant', dueDate: '2026-12-12', status: 'Ready for Review', docName: 'Fire_NOC_Checklist_Draft.pdf' },
      { id: 'HND-04', category: 'Utilities', item: 'MSEDCL Common Meter & Underground Sump/Pump Automation Keys', owner: 'Site Engineer', dueDate: '2026-12-10', status: 'In Progress', docName: 'MSEDCL_Meter_Schedule.xlsx' },
      { id: 'HND-05', category: 'Society Registration', item: 'Form-A Member Signatures & Share Certificate Register (120 Members)', owner: 'Society Promoter', dueDate: '2026-12-20', status: 'Documents Pending', docName: 'Member_KYC_Tracker_v3.xlsx' },
      { id: 'HND-06', category: 'Financial & Conveyance', item: 'Corpus Fund Account Statement & Deemed Conveyance Dossier', owner: 'Builder Finance', dueDate: '2027-01-15', status: 'Not Started', docName: 'Pending' },
    ],
    maintenanceBills: [
      { id: 'MNT-2026-12-A101', flatNo: 'A-101', residentName: 'Adv. Shrikant Gokhale', month: 'Dec 2026', baseMaintenance: 3500, parking: 500, sinkingFund: 500, previousDues: 1000, lateFee: 0, totalPayable: 5500, paidAmount: 0, status: 'Unpaid', dueDate: '2026-12-15' },
      { id: 'MNT-2026-12-A102', flatNo: 'A-102', residentName: 'Rohan & Pooja Kulkarni', month: 'Dec 2026', baseMaintenance: 3500, parking: 500, sinkingFund: 500, previousDues: 0, lateFee: 0, totalPayable: 4500, paidAmount: 4500, status: 'Paid', dueDate: '2026-12-15' },
      { id: 'MNT-2026-12-A201', flatNo: 'A-201', residentName: 'Dr. Vandana Patwardhan', month: 'Dec 2026', baseMaintenance: 4200, parking: 1000, sinkingFund: 600, previousDues: 0, lateFee: 0, totalPayable: 5800, paidAmount: 5800, status: 'Paid', dueDate: '2026-12-15' },
      { id: 'MNT-2026-12-B104', flatNo: 'B-104', residentName: 'Sameer Chitale', month: 'Dec 2026', baseMaintenance: 3500, parking: 500, sinkingFund: 500, previousDues: 4500, lateFee: 250, totalPayable: 9250, paidAmount: 0, status: 'Overdue', dueDate: '2026-12-10' },
      { id: 'MNT-2026-12-B302', flatNo: 'B-302', residentName: 'Minal Joshi', month: 'Dec 2026', baseMaintenance: 3500, parking: 0, sinkingFund: 500, previousDues: 0, lateFee: 0, totalPayable: 4000, paidAmount: 0, status: 'Unpaid', dueDate: '2026-12-15' },
    ],
    societyExpenses: [
      { id: 'SE-01', date: '2026-12-01', category: 'Security salaries', vendor: 'Raksha Guards Security Services', amount: 118000, status: 'Paid' },
      { id: 'SE-02', date: '2026-12-02', category: 'Housekeeping', vendor: 'Swachh Facility Management', amount: 74000, status: 'Paid' },
      { id: 'SE-03', date: '2026-12-03', category: 'Common electricity', vendor: 'MSEDCL', amount: 52400, status: 'Paid' },
      { id: 'SE-04', date: '2026-12-04', category: 'Lift maintenance', vendor: 'KONE Elevators India', amount: 18500, status: 'Pending' },
      { id: 'SE-05', date: '2026-12-05', category: 'Garden maintenance', vendor: 'GreenScape Horticulturists', amount: 14000, status: 'Paid' },
    ],
    complaints: [
      { id: 'CMP-108', flatNo: 'A-101', residentName: 'Adv. Shrikant Gokhale', category: 'Plumbing', title: 'Low water pressure in master bathroom overhead line', description: 'Pressure drops between 7:30 AM and 9:00 AM daily.', date: '2026-12-04', assignedTo: 'Ramesh Plumber (Facility)', status: 'In Progress', priority: 'Medium' },
      { id: 'CMP-107', flatNo: 'B-203', residentName: 'Deepak Nair', category: 'Lift issue', title: 'Wing B Passenger Lift door sensor slow closing', description: 'Lift pauses for 12 seconds on 2nd floor.', date: '2026-12-03', assignedTo: 'KONE Technician', status: 'Assigned', priority: 'High' },
      { id: 'CMP-104', flatNo: 'A-301', residentName: 'Swati Kulkarni', category: 'Parking', title: 'Visitor car parked in allotted slot P-14', description: 'Resolved by gate security within 20 mins.', date: '2026-11-29', assignedTo: 'Gate Supervisor', status: 'Resolved', priority: 'Low' },
    ],
    announcements: [
      { id: 'ANN-01', date: '2026-12-05', title: 'Special General Body Meeting for Society Registration Sign-off', body: 'All flat owners are requested to assemble at the Clubhouse on Sunday, 13 Dec 2026 at 10:30 AM with Aadhaar & Index-II copies for Form-A attestation.', tag: 'Society Formation' },
      { id: 'ANN-02', date: '2026-12-02', title: 'Overhead Water Tank Cleaning Schedule', body: 'Wing A & B overhead tanks will be cleaned on 09 Dec between 11:00 AM and 3:00 PM. Please store water accordingly.', tag: 'Maintenance' },
    ],
    amcContracts: [
      { id: 'AMC-01', equipment: 'Passenger & Stretcher Lifts (4 Units)', vendor: 'KONE Elevators India', contact: '+91 22 6611 9000', expiryDate: '2027-09-30', annualCost: 220000, status: 'Active (Builder Warranty)' },
      { id: 'AMC-02', equipment: 'Diesel Generator 125 kVA Backup', vendor: 'Kirloskar Care Authorized', contact: '+91 98204 71200', expiryDate: '2026-12-22', annualCost: 48000, status: 'Renewal Due in 16 Days' },
      { id: 'AMC-03', equipment: 'Fire Hydrant & Sprinkler Booster Pumps', vendor: 'SafeGuard Fire Systems', contact: '+91 98199 30211', expiryDate: '2027-03-31', annualCost: 65000, status: 'Active' },
      { id: 'AMC-04', equipment: 'CCTV & Boom Barrier Access Control', vendor: 'Hikvision Partner Thane', contact: '+91 97650 88210', expiryDate: '2027-01-15', annualCost: 36000, status: 'Upcoming Renewal' },
    ]
  },

  auditLogs: [
    { id: 'LOG-01', time: '06 Dec 2026, 08:45 AM', actor: 'Er. Siddharth Joshi (Site Engineer)', action: 'Verified Water Tanker #WTK-901 (10,000 L) at Greenview Residency' },
    { id: 'LOG-02', time: '05 Dec 2026, 06:15 PM', actor: 'Er. Siddharth Joshi (Site Engineer)', action: 'Recorded physical cement stock verification: 315 bags (Below 350 reorder alert)' },
    { id: 'LOG-03', time: '04 Dec 2026, 02:30 PM', actor: 'System Alert Engine', action: 'Flagged Invoice INV-2026-084 (Shreeji Steel) as 19 days overdue' },
  ]
};

// ============================================================================
// 3. ROLE DEFINITIONS & NAVIGATION ARCHITECTURE
// ============================================================================

const ROLES = [
  { id: 'owner', label: 'Builder / Owner', user: 'Rajeshwar Deshmukh', title: 'Managing Director', badge: 'Full ERP Access' },
  { id: 'accountant', label: 'Accountant', user: 'CA Sneha Kulkarni', title: 'Head of Finance & GST', badge: 'Finance & Payables' },
  { id: 'engineer', label: 'Site Engineer', user: 'Er. Siddharth Joshi', title: 'Sr. Project Engineer', badge: 'Site & Inventory' },
  { id: 'sales', label: 'Sales Manager', user: 'Pooja Nair', title: 'VP Sales & CRM', badge: 'CRM & Bookings' },
  { id: 'society', label: 'Society Manager', user: 'Kiran Deshmukh', title: 'Estate & Handover Lead', badge: 'Society & Handover' },
  { id: 'resident', label: 'Customer / Resident', user: 'Adv. Shrikant Gokhale', title: 'Owner — Flat A-101', badge: 'Resident View' },
];

const NAV_GROUPS = [
  {
    group: 'Overview',
    items: [
      { id: 'dashboard', label: 'Owner Dashboard', icon: LayoutDashboard, roles: ['owner', 'accountant', 'engineer', 'sales', 'society'] },
      { id: 'projects', label: 'Projects Portfolio', icon: Building2, roles: ['owner', 'accountant', 'engineer', 'sales', 'society'] },
    ]
  },
  {
    group: 'Financial Management',
    items: [
      { id: 'partners', label: 'Partner Investments', icon: Users, roles: ['owner', 'accountant'] },
      { id: 'expenses', label: 'Project Expenses', icon: Receipt, roles: ['owner', 'accountant', 'engineer'] },
      { id: 'suppliers', label: 'Supplier Payments', icon: Wallet, roles: ['owner', 'accountant'] },
      { id: 'cashflow', label: 'Cash Flow & Budget', icon: TrendingUp, roles: ['owner', 'accountant'] },
    ]
  },
  {
    group: 'Construction Operations',
    items: [
      { id: 'cement', label: 'Cement Inventory', icon: Package, roles: ['owner', 'accountant', 'engineer'] },
      { id: 'tankers', label: 'Water Tankers', icon: Droplets, roles: ['owner', 'accountant', 'engineer'] },
      { id: 'contractors', label: 'Contractors & Labour', icon: HardHat, roles: ['owner', 'accountant', 'engineer'] },
      { id: 'dpr', label: 'Daily Site Reports', icon: ClipboardList, roles: ['owner', 'engineer'] },
    ]
  },
  {
    group: 'Sales & Customers',
    items: [
      { id: 'crm', label: 'Lead CRM Pipeline', icon: UserCheck, roles: ['owner', 'sales'] },
      { id: 'flats', label: 'Flat Inventory & Booking', icon: Grid, roles: ['owner', 'sales', 'accountant'] },
      { id: 'customers', label: 'Customer Ledger', icon: KeyRound, roles: ['owner', 'sales', 'accountant'] },
      { id: 'portal', label: 'Customer Portal', icon: UserCircle, roles: ['owner', 'sales', 'resident'] },
    ]
  },
  {
    group: 'Society & Handover',
    items: [
      { id: 'handover', label: 'Society Formation & Handover', icon: Landmark, roles: ['owner', 'society'] },
      { id: 'maintenance', label: 'Maintenance Billing', icon: FileSpreadsheet, roles: ['owner', 'society', 'resident'] },
      { id: 'complaints', label: 'Resident Complaints', icon: AlertCircle, roles: ['owner', 'society', 'resident'] },
      { id: 'facilities', label: 'Facility & AMC', icon: Wrench, roles: ['owner', 'society'] },
    ]
  },
  {
    group: 'Management',
    items: [
      { id: 'reports', label: 'Reports & Exports', icon: BarChart3, roles: ['owner', 'accountant', 'society'] },
      { id: 'settings', label: 'Audit Log & Demo Info', icon: Settings, roles: ['owner', 'accountant', 'engineer', 'sales', 'society', 'resident'] },
    ]
  }
];

// ============================================================================
// 4. SHARED UI COMPONENTS (Cards, Badges, Modals, Toasts)
// ============================================================================

const Badge = ({ children, variant = 'neutral' }) => {
  const styles = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    primary: 'bg-blue-50 text-blue-700 border-blue-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    purple: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[variant] || styles.neutral}`}>
      {children}
    </span>
  );
};

const KpiCard = ({ title, value, subtitle, icon: Icon, trend, trendUp, accent = 'blue', onClick }) => {
  const iconBg = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    slate: 'bg-slate-100 text-slate-700',
  }[accent] || 'bg-blue-50 text-blue-600';

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200 p-4 shadow-sm transition-all duration-150 ${onClick ? 'cursor-pointer hover:border-blue-300 hover:shadow-md' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1.5 tracking-tight">{value}</p>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-lg shrink-0 ${iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500 truncate">{subtitle}</span>
          {trend && (
            <span className={`inline-flex items-center font-semibold shrink-0 ml-2 ${trendUp ? 'text-emerald-600' : 'text-red-600'}`}>
              {trendUp ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

const Modal = ({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className={`bg-white rounded-2xl border border-slate-200 shadow-2xl w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden`}>
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between bg-slate-50/70">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
};

const SectionHeader = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
    <div>
      <h1 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
      {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </div>
);

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Persistent Demo State
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem('buildflow_erp_demo_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load demo state:', e);
    }
    return INITIAL_DEMO_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem('buildflow_erp_demo_v1', JSON.stringify(data));
    } catch (e) {
      console.error('Failed to persist demo state:', e);
    }
  }, [data]);

  // UI Navigation & Context States
  const [activeRole, setActiveRole] = useState('owner');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState('ALL');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState([]);
  const [toast, setToast] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [selectedInvoiceIdForModal, setSelectedInvoiceIdForModal] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(prev => (prev && Date.now() - prev.id >= 3800 ? null : prev));
    }, 4000);
  }, []);

  const addAuditLog = useCallback((action) => {
    const roleObj = ROLES.find(r => r.id === activeRole);
    const entry = {
      id: `LOG-${Date.now()}`,
      time: '06 Dec 2026, Just now',
      actor: `${roleObj?.user} (${roleObj?.label})`,
      action
    };
    setData(prev => ({
      ...prev,
      auditLogs: [entry, ...prev.auditLogs.slice(0, 29)]
    }));
  }, [activeRole]);

  const handleResetDemo = () => {
    localStorage.removeItem('buildflow_erp_demo_v1');
    setData(INITIAL_DEMO_STATE);
    setSelectedProjectId('ALL');
    setActiveRole('owner');
    setActiveTab('dashboard');
    setReadNotifIds([]);
    setResetConfirmOpen(false);
    showToast('All demo records restored to initial MMR dataset.', 'info');
  };

  // Switch role handler (ensures resident lands on Resident Portal if needed)
  const handleRoleChange = (newRole) => {
    setActiveRole(newRole);
    if (newRole === 'resident') {
      setActiveTab('portal');
    } else if (activeTab === 'portal' && newRole !== 'owner' && newRole !== 'sales') {
      setActiveTab('dashboard');
    }
    const roleLabel = ROLES.find(r => r.id === newRole)?.label;
    showToast(`Switched Demo Role to ${roleLabel}`, 'info');
  };

  // ==========================================================================
  // DERIVED REAL-TIME FINANCIAL & OPERATIONAL METRICS (Single Source of Truth)
  // ==========================================================================

  const metrics = useMemo(() => {
    const prjFilter = (item) => selectedProjectId === 'ALL' || item.projectId === selectedProjectId;

    // 1. Partner Capital
    const totalCommitted = data.partners.reduce((s, p) => s + p.committedCapital, 0);
    const totalContributed = data.partnerTransactions
      .filter(t => t.type === 'Contribution')
      .reduce((s, t) => s + t.amount, 0);
    const totalWithdrawn = data.partnerTransactions
      .filter(t => t.type === 'Withdrawal')
      .reduce((s, t) => s + t.amount, 0);
    const totalPartnerLoans = data.partnerTransactions
      .filter(t => t.type === 'Partner Loan')
      .reduce((s, t) => s + t.amount, 0);
    const netPartnerCapital = totalContributed - totalWithdrawn + totalPartnerLoans;

    // 2. Project Budgets & Expenses
    const filteredProjects = data.projects.filter(p => selectedProjectId === 'ALL' || p.id === selectedProjectId);
    const totalApprovedBudget = filteredProjects.reduce((s, p) => s + p.budget, 0);

    const filteredExpenses = data.expenses.filter(prjFilter);
    const paidExpenses = filteredExpenses
      .filter(e => e.status === 'Paid')
      .reduce((s, e) => s + e.amount, 0);
    const approvedUnpaidExpenses = filteredExpenses
      .filter(e => e.status === 'Approved')
      .reduce((s, e) => s + e.amount, 0);
    const pendingExpenses = filteredExpenses
      .filter(e => e.status === 'Pending')
      .reduce((s, e) => s + e.amount, 0);

    // 3. Supplier Invoices, Overdues & Interest
    const filteredInvoices = data.supplierInvoices.filter(prjFilter).map(inv => {
      const outstanding = Math.max(0, inv.totalAmount - inv.paidAmount);
      const diffDays = daysBetween(inv.dueDate, TODAY_ISO); // > 0 means overdue
      const overdueDays = outstanding > 0 && diffDays > 0 ? diffDays : 0;
      const daysUntilDue = outstanding > 0 && diffDays <= 0 ? Math.abs(diffDays) : null;
      const estimatedInterest = overdueDays > 0
        ? Math.round((outstanding * (inv.interestRatePa / 100) * overdueDays) / 365)
        : 0;
      let status = 'Paid';
      if (outstanding > 0) {
        if (overdueDays > 0) status = 'Overdue';
        else if (daysUntilDue !== null && daysUntilDue <= 7) status = 'Due Soon';
        else if (inv.paidAmount > 0) status = 'Partially Paid';
        else status = 'Unpaid';
      }
      return {
        ...inv,
        outstanding,
        overdueDays,
        daysUntilDue,
        estimatedInterest,
        computedStatus: status
      };
    });

    const totalSupplierOutstanding = filteredInvoices.reduce((s, i) => s + i.outstanding, 0);
    const overdueInvoices = filteredInvoices.filter(i => i.overdueDays > 0);
    const overduePayableAmount = overdueInvoices.reduce((s, i) => s + i.outstanding, 0);
    const totalEstimatedInterest = overdueInvoices.reduce((s, i) => s + i.estimatedInterest, 0);
    const dueThisWeekInvoices = filteredInvoices.filter(i => i.daysUntilDue !== null && i.daysUntilDue <= 7);
    const dueThisWeekAmount = dueThisWeekInvoices.reduce((s, i) => s + i.outstanding, 0);

    // 4. Sales & Customer Collections
    const filteredFlats = data.flats.filter(prjFilter);
    const totalUnits = filteredProjects.reduce((s, p) => s + p.totalUnits, 0);
    // Base booked units from project scale + live booked flats in sample matrix
    const liveSoldFlats = filteredFlats.filter(f => f.status === 'Sold').length;
    const baseBookedOffset = selectedProjectId === 'ALL' ? 168 : selectedProjectId === 'PRJ-01' ? 54 : selectedProjectId === 'PRJ-02' ? 28 : 86;
    const totalBookedUnits = baseBookedOffset + liveSoldFlats;

    const filteredCustomers = data.customers.filter(prjFilter);
    const totalCustomerCollected = filteredCustomers.reduce((s, c) => s + c.paidAmount, 0) + (selectedProjectId === 'ALL' ? 68500000 : 22000000);
    const customerOverdueTotal = filteredCustomers.reduce((s, c) => s + c.overdueAmount, 0);

    // 5. Consolidated Construction Spend & Available Cash
    // Baseline historical site spend + live tracked paid expenses
    const historicalBaseSpend = selectedProjectId === 'ALL' ? 142000000 : selectedProjectId === 'PRJ-01' ? 54000000 : selectedProjectId === 'PRJ-02' ? 21000000 : 67000000;
    const totalConstructionSpend = historicalBaseSpend + paidExpenses;
    const totalCashInflow = netPartnerCapital + totalCustomerCollected;
    const availableCashBalance = Math.max(4250000, totalCashInflow - totalConstructionSpend);

    // 6. Cement & Water Tankers
    const cemReceipts = data.cementInventory.movements
      .filter(m => prjFilter(m) && m.type === 'GRN Receipt')
      .reduce((s, m) => s + (m.bags - (m.damagedBags || 0)), 0);
    const cemIssued = data.cementInventory.movements
      .filter(m => prjFilter(m) && m.type === 'Site Issue')
      .reduce((s, m) => s + m.bags, 0);
    const expectedCementStock = data.cementInventory.openingStock + cemReceipts - cemIssued;

    const filteredTankers = data.waterTankers.filter(prjFilter);
    const tankersDeliveredToday = filteredTankers.filter(t => t.date === TODAY_ISO && t.status === 'Delivered');
    const tankersPending = filteredTankers.filter(t => t.status === 'Pending Verification');
    const totalWaterReceivedLiters = filteredTankers
      .filter(t => t.status === 'Delivered')
      .reduce((s, t) => s + t.receivedLiters, 0);
    const totalWaterExpense = filteredTankers
      .filter(t => t.status === 'Delivered')
      .reduce((s, t) => s + t.rate, 0);

    // 7. Society & Handover
    const handoverTotal = data.society.handoverChecklist.length;
    const handoverDone = data.society.handoverChecklist.filter(h => h.status === 'Completed').length;
    const pendingHandoverTasks = handoverTotal - handoverDone;

    const maintBilled = data.society.maintenanceBills.reduce((s, b) => s + b.totalPayable, 0);
    const maintCollected = data.society.maintenanceBills.reduce((s, b) => s + b.paidAmount, 0);
    const maintOutstanding = Math.max(0, maintBilled - maintCollected);
    const openComplaints = data.society.complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Closed').length;

    const avgProgress = filteredProjects.length
      ? Math.round(filteredProjects.reduce((s, p) => s + p.progress, 0) / filteredProjects.length)
      : 0;

    return {
      totalCommitted,
      totalContributed,
      totalWithdrawn,
      totalPartnerLoans,
      netPartnerCapital,
      totalApprovedBudget,
      paidExpenses,
      approvedUnpaidExpenses,
      pendingExpenses,
      totalConstructionSpend,
      availableCashBalance,
      filteredInvoices,
      totalSupplierOutstanding,
      overdueInvoices,
      overduePayableAmount,
      totalEstimatedInterest,
      dueThisWeekInvoices,
      dueThisWeekAmount,
      totalUnits,
      totalBookedUnits,
      totalCustomerCollected,
      customerOverdueTotal,
      avgProgress,
      cemReceipts,
      cemIssued,
      expectedCementStock,
      tankersDeliveredToday,
      tankersPending,
      totalWaterReceivedLiters,
      totalWaterExpense,
      handoverTotal,
      handoverDone,
      pendingHandoverTasks,
      maintBilled,
      maintCollected,
      maintOutstanding,
      openComplaints,
    };
  }, [data, selectedProjectId]);

  // Dynamic Notifications generated directly from live state
  const notifications = useMemo(() => {
    const list = [];
    metrics.overdueInvoices.forEach(inv => {
      const sup = data.suppliers.find(s => s.id === inv.supplierId);
      list.push({
        id: `NOTIF-OVD-${inv.id}`,
        severity: 'danger',
        title: `Supplier Invoice Overdue (${inv.overdueDays}d)`,
        desc: `${sup?.name} — ${inv.invoiceNo} (${formatINR(inv.outstanding)} + ~${formatINR(inv.estimatedInterest)} est. interest)`,
        targetTab: 'suppliers',
        invoiceId: inv.id
      });
    });
    metrics.dueThisWeekInvoices.forEach(inv => {
      const sup = data.suppliers.find(s => s.id === inv.supplierId);
      list.push({
        id: `NOTIF-DUE-${inv.id}`,
        severity: 'warning',
        title: `Supplier Payment Due in ${inv.daysUntilDue} Days`,
        desc: `${sup?.name} — ${inv.invoiceNo} (${formatINR(inv.outstanding)})`,
        targetTab: 'suppliers',
        invoiceId: inv.id
      });
    });
    if (metrics.expectedCementStock < data.cementInventory.reorderLevel) {
      list.push({
        id: 'NOTIF-CEM-LOW',
        severity: 'warning',
        title: 'Cement Stock Below Reorder Level',
        desc: `Current stock is ${metrics.expectedCementStock} bags (Reorder threshold: ${data.cementInventory.reorderLevel} bags).`,
        targetTab: 'cement'
      });
    }
    if (metrics.tankersPending.length > 0) {
      list.push({
        id: 'NOTIF-WTK-PEND',
        severity: 'info',
        title: `${metrics.tankersPending.length} Water Tanker(s) Awaiting Verification`,
        desc: `Gate arrival pending dipstick sign-off by Site Engineer.`,
        targetTab: 'tankers'
      });
    }
    data.contractors.filter(c => c.pendingRaBill > 0).forEach(c => {
      list.push({
        id: `NOTIF-CNT-${c.id}`,
        severity: 'info',
        title: 'Contractor RA Bill Awaiting Approval',
        desc: `${c.name} — ${formatINR(c.pendingRaBill)} (${c.status})`,
        targetTab: 'contractors'
      });
    });
    if (metrics.customerOverdueTotal > 0) {
      list.push({
        id: 'NOTIF-CUST-OVD',
        severity: 'danger',
        title: 'Customer Slab Instalment Overdue',
        desc: `Prashant Sawant (Flat A-102) — ${formatINR(metrics.customerOverdueTotal)} pending.`,
        targetTab: 'customers'
      });
    }
    if (metrics.maintOutstanding > 0) {
      list.push({
        id: 'NOTIF-SOC-DUE',
        severity: 'warning',
        title: 'Society Maintenance Dues Pending',
        desc: `Lakefront Enclave CHS — ${formatINR(metrics.maintOutstanding)} receivable across unpaid flats.`,
        targetTab: 'maintenance'
      });
    }
    return list;
  }, [metrics, data]);

  const unreadCount = notifications.filter(n => !readNotifIds.includes(n.id)).length;

  const handleAlertClick = (notif) => {
    setReadNotifIds(prev => [...new Set([...prev, notif.id])]);
    setNotifOpen(false);
    setActiveTab(notif.targetTab);
    if (notif.invoiceId) {
      setSelectedInvoiceIdForModal(notif.invoiceId);
    }
  };

  // Current Role Metadata
  const currentRoleObj = ROLES.find(r => r.id === activeRole) || ROLES[0];
  const currentProjectObj = data.projects.find(p => p.id === selectedProjectId);

  // Filtered navigation based on role
  const visibleNavGroups = useMemo(() => {
    return NAV_GROUPS.map(g => ({
      ...g,
      items: g.items.filter(item => item.roles.includes(activeRole))
    })).filter(g => g.items.length > 0);
  }, [activeRole]);

  // ==========================================================================
  // RENDER MODULE ROUTER
  // ==========================================================================

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <OwnerDashboardModule
            data={data}
            metrics={metrics}
            notifications={notifications}
            onAlertClick={handleAlertClick}
            onNavigate={setActiveTab}
            selectedProjectId={selectedProjectId}
            onSelectProject={setSelectedProjectId}
          />
        );
      case 'projects':
        return (
          <ProjectsPortfolioModule
            data={data}
            onSelectProject={(id) => {
              setSelectedProjectId(id);
              setActiveTab('dashboard');
              showToast('Filtered workspace to selected project', 'info');
            }}
          />
        );
      case 'partners':
        return (
          <PartnerInvestmentModule
            data={data}
            setData={setData}
            metrics={metrics}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'expenses':
        return (
          <ExpenseManagementModule
            data={data}
            setData={setData}
            metrics={metrics}
            selectedProjectId={selectedProjectId}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'suppliers':
        return (
          <SupplierPaymentsModule
            data={data}
            setData={setData}
            metrics={metrics}
            selectedProjectId={selectedProjectId}
            showToast={showToast}
            addAuditLog={addAuditLog}
            initialSelectedInvoiceId={selectedInvoiceIdForModal}
            clearInitialSelectedInvoiceId={() => setSelectedInvoiceIdForModal(null)}
          />
        );
      case 'cashflow':
        return <CashFlowModule data={data} metrics={metrics} selectedProjectId={selectedProjectId} />;
      case 'cement':
        return (
          <CementInventoryModule
            data={data}
            setData={setData}
            metrics={metrics}
            selectedProjectId={selectedProjectId}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'tankers':
        return (
          <WaterTankerModule
            data={data}
            setData={setData}
            metrics={metrics}
            selectedProjectId={selectedProjectId}
            currentUser={currentRoleObj.user}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'contractors':
        return (
          <ContractorsLabourModule
            data={data}
            setData={setData}
            selectedProjectId={selectedProjectId}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'dpr':
        return (
          <DailySiteReportsModule
            data={data}
            setData={setData}
            selectedProjectId={selectedProjectId}
            currentUser={currentRoleObj.user}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'crm':
        return (
          <SalesCrmModule
            data={data}
            setData={setData}
            selectedProjectId={selectedProjectId}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'flats':
        return (
          <FlatInventoryBookingModule
            data={data}
            setData={setData}
            selectedProjectId={selectedProjectId}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'customers':
        return (
          <CustomerLedgerModule
            data={data}
            setData={setData}
            selectedProjectId={selectedProjectId}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'portal':
        return (
          <CustomerResidentPortalModule
            data={data}
            setData={setData}
            showToast={showToast}
            addAuditLog={addAuditLog}
            onSwitchToManager={() => {
              setActiveRole('society');
              setActiveTab('complaints');
              showToast('Switched to Society Manager to process resident complaint', 'info');
            }}
          />
        );
      case 'handover':
        return (
          <SocietyHandoverModule
            data={data}
            setData={setData}
            metrics={metrics}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'maintenance':
        return (
          <SocietyMaintenanceModule
            data={data}
            setData={setData}
            metrics={metrics}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'complaints':
        return (
          <ResidentComplaintsModule
            data={data}
            setData={setData}
            activeRole={activeRole}
            showToast={showToast}
            addAuditLog={addAuditLog}
          />
        );
      case 'facilities':
        return <FacilityAmcModule data={data} />;
      case 'reports':
        return <ReportsAnalyticsModule data={data} metrics={metrics} selectedProjectId={selectedProjectId} showToast={showToast} />;
      case 'settings':
        return <SettingsAuditModule data={data} onResetDemo={() => setResetConfirmOpen(true)} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col lg:flex-row font-sans antialiased">
      {/* Toast Feedback Banner */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border bg-slate-900 text-white border-slate-700 text-sm max-w-md animate-bounce">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          ) : (
            <Info className="w-5 h-5 text-blue-400 shrink-0" />
          )}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ==================================================================== */}
      {/* LEFT SIDEBAR (#101827 Enterprise Dark Navy)                          */}
      {/* ==================================================================== */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-68 bg-[#101827] text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-200 shrink-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Logo Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/90">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-white font-bold text-base tracking-tight">BuildFlow</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  ERP
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-none mt-0.5">Parable Pixel Media</p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Project Selector */}
        <div className="px-4 py-3 border-b border-slate-800/80 bg-slate-900/50">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Active Project Scope
          </label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full bg-slate-800/90 text-white text-xs font-medium rounded-lg px-2.5 py-2 border border-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All MMR Projects (3 Sites)</option>
            {data.projects.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.shortLocation.split(',')[0]})
              </option>
            ))}
          </select>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {visibleNavGroups.map(group => (
            <div key={group.group}>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                {group.group}
              </p>
              <div className="space-y-0.5">
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'suppliers' && metrics.overdueInvoices.length > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-red-500 text-white">
                          {metrics.overdueInvoices.length}
                        </span>
                      )}
                      {item.id === 'cement' && metrics.expectedCementStock < data.cementInventory.reorderLevel && (
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                      )}
                      {item.id === 'tankers' && metrics.tankersPending.length > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950">
                          {metrics.tankersPending.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Demo Control */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/70 space-y-2">
          <button
            onClick={() => setResetConfirmOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* ==================================================================== */}
      {/* MAIN CONTENT SHELL                                                   */}
      {/* ==================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Demo Disclaimer Strip */}
        <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-1.5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-200/80 text-amber-950 font-semibold text-[11px]">
              <Sparkles className="w-3 h-3" /> INTERACTIVE DEMO MODE
            </span>
            <span className="text-amber-800">
              All projects, INR figures, supplier bills & society records are <strong>fictional demonstration data</strong> (Asia/Kolkata • 06 Dec 2026).
            </span>
          </div>
          <span className="text-[11px] text-amber-700 hidden sm:inline">
            Client-side role simulation • No live banking or statutory filing connected
          </span>
        </div>

        {/* Main Top Navigation Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumbs */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
              <span className="font-medium text-slate-700 hidden sm:inline">BuildFlow</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              <span className="font-medium text-blue-600 truncate">
                {currentProjectObj ? currentProjectObj.name : 'All Projects'}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-semibold text-slate-900 capitalize truncate">
                {NAV_GROUPS.flatMap(g => g.items).find(i => i.id === activeTab)?.label || 'Dashboard'}
              </span>
            </div>
          </div>

          {/* Right Action Controls: Role Switcher, Notifications, Profile */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Global Quick Search */}
            <div className="relative hidden md:block w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    const q = searchQuery.toLowerCase();
                    if (q.includes('steel') || q.includes('inv') || q.includes('sup')) setActiveTab('suppliers');
                    else if (q.includes('cement')) setActiveTab('cement');
                    else if (q.includes('tanker') || q.includes('water')) setActiveTab('tankers');
                    else if (q.includes('flat') || q.includes('bhk')) setActiveTab('flats');
                    else if (q.includes('soc') || q.includes('maint')) setActiveTab('maintenance');
                    else setActiveTab('reports');
                    showToast(`Jumped to matching module for "${searchQuery}"`, 'info');
                  }
                }}
                placeholder="Jump to module (e.g. steel)..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            {/* DEMO ROLE SWITCHER */}
            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-lg px-2 py-1">
              <span className="text-[10px] font-semibold uppercase text-slate-500 hidden xl:inline">Role:</span>
              <select
                value={activeRole}
                onChange={(e) => handleRoleChange(e.target.value)}
                aria-label="Switch Demo Role"
                className="bg-transparent text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer pr-1"
              >
                {ROLES.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
                title="Operational & Financial Alerts"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <span className="text-xs font-bold text-slate-900">Actionable System Alerts ({notifications.length})</span>
                    <button
                      onClick={() => setReadNotifIds(notifications.map(n => n.id))}
                      className="text-[11px] font-medium text-blue-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.map(n => {
                      const isRead = readNotifIds.includes(n.id);
                      return (
                        <button
                          key={n.id}
                          onClick={() => handleAlertClick(n)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-3 ${isRead ? 'opacity-65' : 'bg-blue-50/20'}`}
                        >
                          <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                            n.severity === 'danger' ? 'bg-red-600' : n.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-600'
                          }`} />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{n.desc}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Active Demo User Pill */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                {currentRoleObj.user.split(' ').map(w => w[0]).slice(0, 2).join('')}
              </div>
              <div className="hidden xl:block leading-tight">
                <p className="text-xs font-semibold text-slate-900">{currentRoleObj.user}</p>
                <p className="text-[10px] text-slate-500">{currentRoleObj.badge}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Module Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {renderActiveModule()}
        </main>

        {/* Tasteful Enterprise Demo Footer */}
        <footer className="border-t border-slate-200 bg-white px-6 py-3.5 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-medium text-slate-600">
            BuildFlow ERP — Interactive Concept Demo | Presented by <span className="text-slate-900 font-semibold">Parable Pixel Media</span>
          </p>
          <p className="text-[11px] text-slate-400">
            Synthetic MMR real-estate dataset • All calculations update live across modules
          </p>
        </footer>
      </div>

      {/* Reset Confirmation Modal */}
      <Modal
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset Demonstration Dataset?"
        subtitle="This will clear any edits made during your walkthrough and restore default fictional MMR records."
      >
        <div className="text-sm text-slate-600 space-y-2">
          <p>Restoring default demo data will reset:</p>
          <ul className="list-disc pl-5 text-xs space-y-1 text-slate-500">
            <li>Partner capital contributions & loans</li>
            <li>Overdue steel invoice (INV-2026-084) & supplier payments</li>
            <li>Cement bag receipts/issues & pending water tankers</li>
            <li>Flat availability matrix, society handover checklist & maintenance bills</li>
          </ul>
        </div>
        <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            onClick={() => setResetConfirmOpen(false)}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleResetDemo}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
          >
            Confirm Reset
          </button>
        </div>
      </Modal>
    </div>
  );
}

// ============================================================================
// MODULE 1: BUILDER OWNER DASHBOARD (Consolidated Financial + Site + CRM)
// ============================================================================

function OwnerDashboardModule({ data, metrics, notifications, onAlertClick, onNavigate, selectedProjectId, onSelectProject }) {
  const monthlyCashChart = [
    { month: 'Jul 26', inflow: 185, outflow: 142, budget: 150 },
    { month: 'Aug 26', inflow: 220, outflow: 168, budget: 175 },
    { month: 'Sep 26', inflow: 195, outflow: 190, budget: 185 },
    { month: 'Oct 26', inflow: 260, outflow: 215, budget: 210 },
    { month: 'Nov 26', inflow: 240, outflow: 228, budget: 220 },
    { month: 'Dec 26', inflow: 175, outflow: Math.round(metrics.paidExpenses / 100000) + 145, budget: 195 },
  ];

  const costBreakdownData = [
    { name: 'RCC & Contractors', value: 42, color: '#2563EB' },
    { name: 'Steel & Cement', value: 28, color: '#0F172A' },
    { name: 'RMC & Aggregates', value: 14, color: '#16A34A' },
    { name: 'Labour & Machinery', value: 10, color: '#F59E0B' },
    { name: 'Approvals & Utils', value: 6, color: '#64748B' },
  ];

  const ageingData = [
    { bucket: 'Current (0-15d)', amount: Math.round(metrics.dueThisWeekAmount / 100000) || 6.4 },
    { bucket: '16-30 Days', amount: 3.85 },
    { bucket: 'Overdue > 30d', amount: Number((metrics.overduePayableAmount / 100000).toFixed(2)) },
  ];

  const guidedJourneys = [
    {
      step: '01',
      title: 'Track Partner Investments',
      desc: 'Log multi-partner equity, loans & separate profit-sharing splits.',
      tab: 'partners',
      badge: 'Capital Ledger'
    },
    {
      step: '02',
      title: 'Prevent Supplier Payment Delays',
      desc: 'Inspect overdue steel invoice, calculate 18% p.a. interest & settle.',
      tab: 'suppliers',
      badge: 'Overdue Alert'
    },
    {
      step: '03',
      title: 'Verify Cement & Water Tankers',
      desc: 'Record cement GRN/issues & sign off pending gate water tankers.',
      tab: 'cement',
      badge: 'Site Controls'
    },
    {
      step: '04',
      title: 'Manage Flat Sales & Customers',
      desc: 'Book an available flat in Greenview Residency & preview Resident Portal.',
      tab: 'flats',
      badge: 'CRM & Portal'
    },
    {
      step: '05',
      title: 'Society Formation & Maintenance',
      desc: 'Complete Lakefront Enclave handover items & collect maintenance dues.',
      tab: 'handover',
      badge: 'Handover & CHS'
    }
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Builder Executive Command Center"
        subtitle="Consolidated real-time visibility across partner capital, construction spend, supplier credit, sales & society handover."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedProjectId}
              onChange={(e) => onSelectProject(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs"
            >
              <option value="ALL">All Projects (3 Sites)</option>
              {data.projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <button
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              <FileText className="w-3.5 h-3.5" /> Executive Reports
            </button>
          </div>
        }
      />

      {/* GUIDED DEMO SCENARIO RIBBON */}
      <div className="bg-white rounded-xl border border-blue-200/80 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
              Guided Demo
            </span>
            <h2 className="text-xs font-bold text-slate-900">
              Interactive Builder Walkthrough — Click any workflow card to test live cross-module updates
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {guidedJourneys.map(j => (
            <button
              key={j.step}
              onClick={() => onNavigate(j.tab)}
              className="text-left p-3 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-blue-600">Journey {j.step}</span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-700">
                    {j.badge}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900 group-hover:text-blue-700">{j.title}</p>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{j.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 mt-2.5">
                Launch Workflow <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* PRIMARY FINANCIAL & OPERATIONAL KPI GRID (10 Core KPIs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          title="Partner Capital Pool"
          value={formatINR(metrics.netPartnerCapital, true)}
          subtitle={`Committed: ${formatINR(metrics.totalCommitted, true)}`}
          icon={Users}
          accent="blue"
          onClick={() => onNavigate('partners')}
        />
        <KpiCard
          title="Construction Spend"
          value={formatINR(metrics.totalConstructionSpend, true)}
          subtitle={`Budget: ${formatINR(metrics.totalApprovedBudget, true)}`}
          icon={Receipt}
          accent="slate"
          onClick={() => onNavigate('expenses')}
        />
        <KpiCard
          title="Available Cash Balance"
          value={formatINR(metrics.availableCashBalance, true)}
          subtitle="Liquid escrow & project accounts"
          icon={IndianRupee}
          accent="green"
          trend="Healthy liquidity"
          trendUp={true}
          onClick={() => onNavigate('cashflow')}
        />
        <KpiCard
          title="Supplier Payables"
          value={formatINR(metrics.totalSupplierOutstanding, true)}
          subtitle={`Due 7d: ${formatINR(metrics.dueThisWeekAmount, true)}`}
          icon={Wallet}
          accent="amber"
          onClick={() => onNavigate('suppliers')}
        />
        <KpiCard
          title="Overdue Invoices"
          value={formatINR(metrics.overduePayableAmount, true)}
          subtitle={`Est. Interest: ~${formatINR(metrics.totalEstimatedInterest)}`}
          icon={AlertTriangle}
          accent={metrics.overduePayableAmount > 0 ? 'red' : 'green'}
          trend={metrics.overdueInvoices.length ? `${metrics.overdueInvoices.length} Overdue` : 'Zero Overdue'}
          trendUp={metrics.overdueInvoices.length === 0}
          onClick={() => onNavigate('suppliers')}
        />
        <KpiCard
          title="Avg. Construction Progress"
          value={`${metrics.avgProgress}%`}
          subtitle="Weighted across active towers"
          icon={Building2}
          accent="blue"
          onClick={() => onNavigate('dpr')}
        />
        <KpiCard
          title="Total Booked Units"
          value={`${metrics.totalBookedUnits} / ${metrics.totalUnits}`}
          subtitle={`${Math.round((metrics.totalBookedUnits / Math.max(1, metrics.totalUnits)) * 100)}% inventory sold`}
          icon={Grid}
          accent="green"
          onClick={() => onNavigate('flats')}
        />
        <KpiCard
          title="Customer Collections"
          value={formatINR(metrics.totalCustomerCollected, true)}
          subtitle={`Overdue demand: ${formatINR(metrics.customerOverdueTotal, true)}`}
          icon={KeyRound}
          accent="blue"
          onClick={() => onNavigate('customers')}
        />
        <KpiCard
          title="Cement & Water Control"
          value={`${metrics.expectedCementStock} Bags`}
          subtitle={`${metrics.tankersPending.length} tanker(s) awaiting sign-off`}
          icon={Package}
          accent={metrics.expectedCementStock < data.cementInventory.reorderLevel ? 'amber' : 'green'}
          onClick={() => onNavigate('cement')}
        />
        <KpiCard
          title="Society Handover Tasks"
          value={`${metrics.handoverDone} / ${metrics.handoverTotal}`}
          subtitle={`${metrics.pendingHandoverTasks} tasks pending • Dues ${formatINR(metrics.maintOutstanding)}`}
          icon={Landmark}
          accent="amber"
          onClick={() => onNavigate('handover')}
        />
      </div>

      {/* CHARTS + ACTIONABLE ALERTS PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Cash Inflow vs Outflow & Budget Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Monthly Cash Inflow vs Construction Outflow (₹ Lakhs)</h3>
              <p className="text-xs text-slate-500">Customer collections + partner tranches vs actual site disbursements</p>
            </div>
            <Badge variant="primary">FY 2026–27 (H1-Q3)</Badge>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyCashChart} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} unit="L" />
                <Tooltip
                  formatter={(val) => [`₹${val} Lakhs`, '']}
                  contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="inflow" name="Cash Inflow (₹L)" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outflow" name="Actual Spend (₹L)" fill="#0F172A" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="budget" name="Planned Budget (₹L)" stroke="#16A34A" strokeWidth={2.5} dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Actionable Alerts Widget */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Priority Action Alerts</h3>
              <p className="text-xs text-slate-500">Click any item to inspect & resolve</p>
            </div>
            <Badge variant="danger">{notifications.length} Active</Badge>
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto max-h-72 pr-1">
            {notifications.map(alert => (
              <button
                key={alert.id}
                onClick={() => onAlertClick(alert)}
                className={`w-full text-left p-3 rounded-lg border transition-all flex items-start justify-between gap-2.5 ${
                  alert.severity === 'danger'
                    ? 'bg-red-50/60 border-red-200 hover:bg-red-50'
                    : alert.severity === 'warning'
                    ? 'bg-amber-50/60 border-amber-200 hover:bg-amber-50'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {alert.severity === 'danger' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    )}
                    <p className="text-xs font-bold text-slate-900 truncate">{alert.title}</p>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-snug">{alert.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SECOND CHART ROW: Cost Breakdown & Supplier Payable Ageing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Construction Cost Breakdown</h3>
          <p className="text-xs text-slate-500 mb-4">Share of expenditure across major BOQ heads</p>
          <div className="h-60 flex flex-col sm:flex-row items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={costBreakdownData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {costBreakdownData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => [`${val}% of Spend`, '']} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Supplier Credit Ageing (₹ Lakhs)</h3>
          <p className="text-xs text-slate-500 mb-4">Tracks 30-day credit windows & overdue exposure</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageingData} layout="vertical" margin={{ top: 5, right: 25, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 12, fill: '#64748B' }} unit="L" />
                <YAxis type="category" dataKey="bucket" tick={{ fontSize: 12, fill: '#0F172A' }} width={110} />
                <Tooltip formatter={(val) => [`₹${val} Lakhs`, 'Payable']} />
                <Bar dataKey="amount" radius={[0, 6, 6, 0]}>
                  <Cell fill="#2563EB" />
                  <Cell fill="#F59E0B" />
                  <Cell fill="#DC2626" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* PROJECT PORTFOLIO CARDS */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900">MMR Project Portfolio Summary</h3>
          <button onClick={() => onNavigate('projects')} className="text-xs font-semibold text-blue-600 hover:underline">
            View Full Project Matrix →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {data.projects.map(prj => {
            const actualSpend = prj.id === 'PRJ-01' ? 54480000 : prj.id === 'PRJ-02' ? 21300000 : 67064500;
            const bookedCount = prj.id === 'PRJ-01' ? 58 : prj.id === 'PRJ-02' ? 29 : 114;
            return (
              <div key={prj.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{prj.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{prj.location}</p>
                    </div>
                    <Badge variant={prj.progress >= 95 ? 'success' : 'primary'}>{prj.status}</Badge>
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Stage: <strong className="text-slate-800">{prj.stage}</strong></span>
                      <span className="font-bold text-blue-600">{prj.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${prj.progress >= 95 ? 'bg-emerald-600' : 'bg-blue-600'}`}
                        style={{ width: `${prj.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 text-xs">
                    <div>
                      <p className="text-slate-400">Budget</p>
                      <p className="font-bold text-slate-900 mt-0.5">{formatINR(prj.budget, true)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Actual Spend</p>
                      <p className="font-bold text-slate-900 mt-0.5">{formatINR(actualSpend, true)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Booked Units</p>
                      <p className="font-bold text-emerald-700 mt-0.5">{bookedCount} / {prj.totalUnits}</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onSelectProject(prj.id);
                  }}
                  className="mt-4 w-full py-2 px-3 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-blue-600 text-slate-800 hover:text-white transition-colors flex items-center justify-center gap-1.5"
                >
                  Filter Dashboard to {prj.name} <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PROJECTS PORTFOLIO VIEW
// ============================================================================

function ProjectsPortfolioModule({ data, onSelectProject }) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Projects Portfolio — Mumbai Metropolitan Region"
        subtitle="Active residential developments across Badlapur, Kalyan, and Dombivli."
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {data.projects.map(p => (
          <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-blue-600">{p.id} • {p.reraId}</span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">{p.name}</h3>
                <p className="text-xs text-slate-500">{p.location}</p>
              </div>
              <Badge variant={p.progress >= 95 ? 'success' : 'warning'}>{p.status}</Badge>
            </div>
            <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200/70 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-500">Configuration:</span><span className="font-semibold text-slate-800">{p.towers} Tower(s) • {p.totalUnits} Flats</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Current Stage:</span><span className="font-semibold text-slate-800">{p.stage}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Approved Budget:</span><span className="font-bold text-slate-900">{formatINR(p.budget)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Site Engineer:</span><span className="font-semibold text-slate-800">{p.siteEngineer}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Target Completion:</span><span className="font-semibold text-slate-800">{formatDate(p.expectedCompletion)}</span></div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Physical Construction Progress</span>
                <span className="text-blue-600">{p.progress}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: `${p.progress}%` }} />
              </div>
            </div>
            <button
              onClick={() => onSelectProject(p.id)}
              className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600 transition-colors"
            >
              Open Project Dashboard
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 2: PARTNER INVESTMENT MANAGEMENT (Journey A)
// ============================================================================

function PartnerInvestmentModule({ data, setData, metrics, showToast, addAuditLog }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [partnerId, setPartnerId] = useState(data.partners[0]?.id || 'PRT-01');
  const [projectId, setProjectId] = useState('PRJ-01');
  const [txType, setTxType] = useState('Contribution');
  const [amount, setAmount] = useState('2500000');
  const [date, setDate] = useState(TODAY_ISO);
  const [mode, setMode] = useState('RTGS');
  const [refNo, setRefNo] = useState('HDFCR520261206901');
  const [notes, setNotes] = useState('Tranche 3 RCC slab capital infusion');

  const partnerSummaries = useMemo(() => {
    return data.partners.map(p => {
      const txs = data.partnerTransactions.filter(t => t.partnerId === p.id);
      const contributed = txs.filter(t => t.type === 'Contribution').reduce((s, t) => s + t.amount, 0);
      const withdrawn = txs.filter(t => t.type === 'Withdrawal').reduce((s, t) => s + t.amount, 0);
      const loans = txs.filter(t => t.type === 'Partner Loan').reduce((s, t) => s + t.amount, 0);
      const pendingCommitment = Math.max(0, p.committedCapital - contributed);
      const actualSharePct = metrics.totalContributed > 0 ? ((contributed / metrics.totalContributed) * 100).toFixed(1) : '0.0';
      return {
        ...p,
        contributed,
        withdrawn,
        loans,
        pendingCommitment,
        actualSharePct: Number(actualSharePct)
      };
    });
  }, [data.partners, data.partnerTransactions, metrics.totalContributed]);

  const handleRecordTransaction = (e) => {
    e.preventDefault();
    const numAmt = Number(amount);
    if (!numAmt || numAmt <= 0) {
      showToast('Please enter a valid positive INR amount.', 'error');
      return;
    }
    const partner = data.partners.find(p => p.id === partnerId);
    const newTx = {
      id: `PTX-${Date.now().toString().slice(-4)}`,
      partnerId,
      projectId,
      type: txType,
      amount: numAmt,
      date,
      mode,
      refNo: refNo || 'DEMO-UTR',
      notes,
      proofAttached: true
    };
    setData(prev => ({
      ...prev,
      partnerTransactions: [newTx, ...prev.partnerTransactions]
    }));
    addAuditLog(`Recorded ${txType} of ${formatINR(numAmt)} for ${partner?.name}`);
    showToast(`${txType} of ${formatINR(numAmt)} recorded! Owner cash balance & partner ledger updated.`);
    setModalOpen(false);
  };

  const donutColors = ['#2563EB', '#0F172A', '#16A34A', '#F59E0B'];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Partner Investment & Equity Ledger"
        subtitle="Tracks multi-partner capital calls, actual tranches received, partner loans, withdrawals & separate contractual profit-sharing ratios."
        actions={
          <>
            <button
              onClick={() => exportToCSV('Partner_Investment_Statement', data.partnerTransactions)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" /> Export Statement
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-xs"
            >
              <Plus className="w-4 h-4" /> Record Capital / Loan
            </button>
          </>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Committed Capital"
          value={formatINR(metrics.totalCommitted, true)}
          subtitle={`Across ${data.partners.length} JV / LLP partners`}
          icon={Landmark}
          accent="slate"
        />
        <KpiCard
          title="Total Received Equity"
          value={formatINR(metrics.totalContributed, true)}
          subtitle={`${Math.round((metrics.totalContributed / metrics.totalCommitted) * 100)}% of committed capital`}
          icon={CheckCircle2}
          accent="green"
        />
        <KpiCard
          title="Pending Capital Calls"
          value={formatINR(Math.max(0, metrics.totalCommitted - metrics.totalContributed), true)}
          subtitle="Available to call for slab milestones"
          icon={Clock}
          accent="amber"
        />
        <KpiCard
          title="Partner Unsecured Loans"
          value={formatINR(metrics.totalPartnerLoans, true)}
          subtitle={`Withdrawals: ${formatINR(metrics.totalWithdrawn, true)}`}
          icon={IndianRupee}
          accent="blue"
        />
      </div>

      {/* Partner Breakdown Table + Contribution Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Partner-Wise Capital vs Contractual Profit Share</h3>
              <p className="text-xs text-slate-500">Contractual profit-sharing % is configured independently from capital contributed %</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <th className="py-3 px-4 font-semibold">Partner Name</th>
                  <th className="py-3 px-4 font-semibold text-right">Committed</th>
                  <th className="py-3 px-4 font-semibold text-right">Contributed</th>
                  <th className="py-3 px-4 font-semibold text-right">Pending</th>
                  <th className="py-3 px-4 font-semibold text-right">Partner Loan</th>
                  <th className="py-3 px-4 font-semibold text-center">Actual Capital %</th>
                  <th className="py-3 px-4 font-semibold text-center">Contract Profit %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {partnerSummaries.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="text-[11px] text-slate-500">{p.role} • {p.phone}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-slate-700">{formatINR(p.committedCapital)}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-700">{formatINR(p.contributed)}</td>
                    <td className="py-3.5 px-4 text-right font-medium text-amber-700">{formatINR(p.pendingCommitment)}</td>
                    <td className="py-3.5 px-4 text-right font-medium text-blue-700">{formatINR(p.loans)}</td>
                    <td className="py-3.5 px-4 text-center">
                      <Badge variant="primary">{p.actualSharePct}%</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <Badge variant="purple">{p.profitSharePct}%</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Capital Share Donut */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Actual Capital Contribution Share</h3>
            <p className="text-xs text-slate-500">Live proportion of received equity</p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={partnerSummaries}
                  dataKey="contributed"
                  nameKey="role"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {partnerSummaries.map((_, index) => (
                    <Cell key={index} fill={donutColors[index % donutColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => [formatINR(val), 'Contributed']} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Partner Capital & Loan Transaction Ledger</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Partner</th>
                <th className="py-3 px-4 font-semibold">Project</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">UTR / Ref</th>
                <th className="py-3 px-4 font-semibold">Notes</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.partnerTransactions.map(tx => {
                const partner = data.partners.find(p => p.id === tx.partnerId);
                const prj = data.projects.find(p => p.id === tx.projectId);
                return (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">{formatDate(tx.date)}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{partner?.name}</td>
                    <td className="py-3 px-4 text-slate-600">{prj?.name}</td>
                    <td className="py-3 px-4">
                      <Badge variant={tx.type === 'Contribution' ? 'success' : tx.type === 'Partner Loan' ? 'primary' : 'warning'}>
                        {tx.type}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">{tx.mode} • {tx.refNo}</td>
                    <td className="py-3 px-4 text-slate-600">{tx.notes}</td>
                    <td className={`py-3 px-4 text-right font-bold whitespace-nowrap ${tx.type === 'Withdrawal' ? 'text-red-600' : 'text-emerald-700'}`}>
                      {tx.type === 'Withdrawal' ? '-' : '+'}{formatINR(tx.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Contribution Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Partner Capital Contribution / Loan"
        subtitle="Updates partner equity ledger and owner cash balance immediately."
      >
        <form onSubmit={handleRecordTransaction} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Select Partner</label>
            <select value={partnerId} onChange={e => setPartnerId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
              {data.partners.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Transaction Type</label>
              <select value={txType} onChange={e => setTxType(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="Contribution">Equity Contribution</option>
                <option value="Partner Loan">Unsecured Partner Loan</option>
                <option value="Withdrawal">Capital / Profit Withdrawal</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Allocated Project</label>
              <select value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                {data.projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Amount (INR ₹)</label>
              <input
                type="number"
                required
                min="1000"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 font-semibold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Payment Mode</label>
              <select value={mode} onChange={e => setMode(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="RTGS">RTGS</option>
                <option value="NEFT">NEFT</option>
                <option value="Cheque">Account Payee Cheque</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Bank UTR / Ref Number</label>
              <input
                type="text"
                value={refNo}
                onChange={e => setRefNo(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Narration / Notes</label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">Save Entry</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// MODULE 3: CONSTRUCTION FINANCE & EXPENSE MANAGEMENT (Journey E)
// ============================================================================

const EXPENSE_CATEGORIES = [
  'Cement', 'Steel', 'Sand and aggregates', 'RMC', 'Labour', 'Contractors',
  'Machinery rental', 'Transport', 'Water tankers', 'Electricity', 'Legal and approvals', 'Miscellaneous'
];

function ExpenseManagementModule({ data, setData, metrics, selectedProjectId, showToast, addAuditLog }) {
  const [catFilter, setCatFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  // Form states
  const [expPrj, setExpPrj] = useState(selectedProjectId === 'ALL' ? 'PRJ-01' : selectedProjectId);
  const [expCat, setExpCat] = useState('Cement');
  const [expVendor, setExpVendor] = useState('UltraBuild Cement Distributors');
  const [expDesc, setExpDesc] = useState('OPC 53 Grade 250 bags spot purchase');
  const [expAmount, setExpAmount] = useState('102500');
  const [expStatus, setExpStatus] = useState('Approved');
  const [expMode, setExpMode] = useState('RTGS');

  const filteredExpenses = useMemo(() => {
    return data.expenses.filter(e => {
      if (selectedProjectId !== 'ALL' && e.projectId !== selectedProjectId) return false;
      if (catFilter !== 'ALL' && e.category !== catFilter) return false;
      if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
      return true;
    });
  }, [data.expenses, selectedProjectId, catFilter, statusFilter]);

  const handleAddExpense = (e) => {
    e.preventDefault();
    const num = Number(expAmount);
    if (!num || num <= 0) {
      showToast('Enter a valid expense amount.', 'error');
      return;
    }
    const newExp = {
      id: `EXP-${Date.now().toString().slice(-4)}`,
      projectId: expPrj,
      date: TODAY_ISO,
      category: expCat,
      vendor: expVendor,
      description: expDesc,
      amount: num,
      status: expStatus,
      mode: expMode,
      linkedInvoiceId: null
    };
    setData(prev => ({ ...prev, expenses: [newExp, ...prev.expenses] }));
    addAuditLog(`Logged ${expStatus} expense of ${formatINR(num)} under ${expCat}`);
    showToast(`Expense (${formatINR(num)}) saved as ${expStatus}.`);
    setModalOpen(false);
  };

  const handleMarkPaid = (expId) => {
    setData(prev => ({
      ...prev,
      expenses: prev.expenses.map(e => e.id === expId ? { ...e, status: 'Paid' } : e)
    }));
    addAuditLog(`Marked expense ${expId} as Paid`);
    showToast('Expense marked as Paid and deducted from cash balance.');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Construction Finance & Expense Ledger"
        subtitle="Strictly distinguishes Paid cash outflows from Approved Unpaid liabilities and Pending site bills."
        actions={
          <>
            <button
              onClick={() => exportToCSV('Construction_Expenses', filteredExpenses)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" /> Add Construction Expense
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Approved Budget" value={formatINR(metrics.totalApprovedBudget, true)} subtitle="Sanctioned project cap" icon={Landmark} accent="slate" />
        <KpiCard title="Actual Paid Expenses" value={formatINR(metrics.totalConstructionSpend, true)} subtitle={`Tracked ledger paid: ${formatINR(metrics.paidExpenses)}`} icon={CheckCircle2} accent="green" />
        <KpiCard title="Approved Unpaid Liabilities" value={formatINR(metrics.approvedUnpaidExpenses)} subtitle="Verified bills queued for payment" icon={Clock} accent="amber" />
        <KpiCard title="Pending Verification Bills" value={formatINR(metrics.pendingExpenses)} subtitle="Awaiting site/finance sign-off" icon={AlertCircle} accent="blue" />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Filter className="w-3.5 h-3.5" /> Filter Ledger:
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs">
          <option value="ALL">All Categories</option>
          {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs">
          <option value="ALL">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Approved">Approved (Unpaid)</option>
          <option value="Pending">Pending Approval</option>
        </select>
      </div>

      {/* Expense Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Project</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Vendor / Payee</th>
                <th className="py-3 px-4 font-semibold">Description</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.map(exp => {
                const prj = data.projects.find(p => p.id === exp.projectId);
                return (
                  <tr key={exp.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">{formatDate(exp.date)}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{prj?.name}</td>
                    <td className="py-3 px-4"><Badge variant="neutral">{exp.category}</Badge></td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{exp.vendor}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{exp.description}</td>
                    <td className="py-3 px-4">
                      <Badge variant={exp.status === 'Paid' ? 'success' : exp.status === 'Approved' ? 'primary' : 'warning'}>
                        {exp.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">{formatINR(exp.amount)}</td>
                    <td className="py-3 px-4 text-right">
                      {exp.status !== 'Paid' ? (
                        <button
                          onClick={() => handleMarkPaid(exp.id)}
                          className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700"
                        >
                          Disburse / Pay
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">{exp.mode}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Construction Expense" subtitle="Assign cost head, project site and approval status.">
        <form onSubmit={handleAddExpense} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Project</label>
              <select value={expPrj} onChange={e => setExpPrj(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                {data.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Cost Category</label>
              <select value={expCat} onChange={e => setExpCat(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Vendor / Payee Name</label>
            <input type="text" required value={expVendor} onChange={e => setExpVendor(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Work / Material Description</label>
            <input type="text" required value={expDesc} onChange={e => setExpDesc(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Amount (₹)</label>
              <input type="number" required min="1" value={expAmount} onChange={e => setExpAmount(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status</label>
              <select value={expStatus} onChange={e => setExpStatus(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="Pending">Pending</option>
                <option value="Approved">Approved (Unpaid)</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mode</label>
              <select value={expMode} onChange={e => setExpMode(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="RTGS">RTGS</option>
                <option value="NEFT">NEFT</option>
                <option value="Cheque">Cheque</option>
                <option value="UPI">UPI</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">Save Expense</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// MODULE 4: SUPPLIER CREDIT & PAYMENT MANAGEMENT (Journey B — Flagship Feature)
// ============================================================================

function SupplierPaymentsModule({
  data, setData, metrics, selectedProjectId, showToast, addAuditLog,
  initialSelectedInvoiceId, clearInitialSelectedInvoiceId
}) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [activeInvoiceId, setActiveInvoiceId] = useState(initialSelectedInvoiceId || null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('RTGS');
  const [paymentRef, setPaymentRef] = useState('UTR202612068842');
  const [customRatePa, setCustomRatePa] = useState(null);

  useEffect(() => {
    if (initialSelectedInvoiceId) {
      setActiveInvoiceId(initialSelectedInvoiceId);
      clearInitialSelectedInvoiceId();
    }
  }, [initialSelectedInvoiceId, clearInitialSelectedInvoiceId]);

  const activeInvoice = useMemo(() => {
    return metrics.filteredInvoices.find(i => i.id === activeInvoiceId) || null;
  }, [metrics.filteredInvoices, activeInvoiceId]);

  useEffect(() => {
    if (activeInvoice) {
      setPaymentAmount(String(activeInvoice.outstanding));
      setCustomRatePa(activeInvoice.interestRatePa);
    }
  }, [activeInvoice]);

  const displayedInvoices = useMemo(() => {
    return metrics.filteredInvoices.filter(inv => {
      if (filterStatus === 'OVERDUE') return inv.overdueDays > 0;
      if (filterStatus === 'DUE_SOON') return inv.daysUntilDue !== null && inv.daysUntilDue <= 7;
      if (filterStatus === 'UNPAID') return inv.outstanding > 0;
      return true;
    });
  }, [metrics.filteredInvoices, filterStatus]);

  const handleRecordSupplierPayment = (e) => {
    e.preventDefault();
    if (!activeInvoice) return;
    const amt = Number(paymentAmount);
    if (!amt || amt <= 0 || amt > activeInvoice.outstanding) {
      showToast(`Enter an amount between ₹1 and ${formatINR(activeInvoice.outstanding)}`, 'error');
      return;
    }

    const sup = data.suppliers.find(s => s.id === activeInvoice.supplierId);
    const newPayment = {
      id: `PAY-${Date.now().toString().slice(-4)}`,
      date: TODAY_ISO,
      amount: amt,
      mode: paymentMode,
      ref: paymentRef || 'UTR-DEMO',
      notes: amt === activeInvoice.outstanding ? 'Final invoice settlement' : 'Partial invoice payment'
    };

    const newExpense = {
      id: `EXP-${Date.now().toString().slice(-4)}`,
      projectId: activeInvoice.projectId,
      date: TODAY_ISO,
      category: activeInvoice.category,
      vendor: sup?.name || 'Supplier',
      description: `Payment against ${activeInvoice.invoiceNo}`,
      amount: amt,
      status: 'Paid',
      mode: paymentMode,
      linkedInvoiceId: activeInvoice.id
    };

    setData(prev => ({
      ...prev,
      supplierInvoices: prev.supplierInvoices.map(inv =>
        inv.id === activeInvoice.id
          ? { ...inv, paidAmount: inv.paidAmount + amt, payments: [...inv.payments, newPayment] }
          : inv
      ),
      expenses: [newExpense, ...prev.expenses]
    }));

    addAuditLog(`Paid ${formatINR(amt)} to ${sup?.name} for ${activeInvoice.invoiceNo}`);
    showToast(`Recorded ${formatINR(amt)} payment for ${activeInvoice.invoiceNo}. Outstanding payables updated!`);
    setActiveInvoiceId(null);
  };

  // Interactive simulated interest calculation inside modal
  const simulatedInterest = useMemo(() => {
    if (!activeInvoice || activeInvoice.overdueDays <= 0) return 0;
    const rate = customRatePa !== null ? Number(customRatePa) : activeInvoice.interestRatePa;
    return Math.round((activeInvoice.outstanding * (rate / 100) * activeInvoice.overdueDays) / 365);
  }, [activeInvoice, customRatePa]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Supplier Credit Periods & Overdue Interest Control"
        subtitle="Monitors 30-day supplier credit terms, flags overdue bills, and estimates potential simple interest exposure."
        actions={
          <button
            onClick={() => exportToCSV('Supplier_Payables_Ageing', displayedInvoices.map(i => ({
              InvoiceNo: i.invoiceNo,
              Supplier: data.suppliers.find(s => s.id === i.supplierId)?.name,
              InvoiceDate: i.invoiceDate,
              DueDate: i.dueDate,
              TotalINR: i.totalAmount,
              PaidINR: i.paidAmount,
              OutstandingINR: i.outstanding,
              OverdueDays: i.overdueDays,
              EstimatedInterestINR: i.estimatedInterest,
              Status: i.computedStatus
            })))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" /> Export Payable Ageing
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Supplier Payables"
          value={formatINR(metrics.totalSupplierOutstanding)}
          subtitle={`${metrics.filteredInvoices.filter(i => i.outstanding > 0).length} open invoices`}
          icon={Wallet}
          accent="blue"
        />
        <KpiCard
          title="Overdue Principal"
          value={formatINR(metrics.overduePayableAmount)}
          subtitle={`${metrics.overdueInvoices.length} invoice(s) past credit period`}
          icon={AlertTriangle}
          accent={metrics.overduePayableAmount > 0 ? 'red' : 'green'}
        />
        <KpiCard
          title="Est. Overdue Interest Exposure"
          value={formatINR(metrics.totalEstimatedInterest)}
          subtitle="Illustrative simple interest @ vendor terms"
          icon={IndianRupee}
          accent={metrics.totalEstimatedInterest > 0 ? 'amber' : 'green'}
        />
        <KpiCard
          title="Due Within 7 Days"
          value={formatINR(metrics.dueThisWeekAmount)}
          subtitle={`${metrics.dueThisWeekInvoices.length} upcoming invoice(s)`}
          icon={Clock}
          accent="amber"
        />
      </div>

      {/* Overdue Steel Invoice Callout Banner for Live Demo */}
      {metrics.overdueInvoices.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-red-900">
                Action Required: Overdue Steel Invoice ({metrics.overdueInvoices[0].invoiceNo}) — {metrics.overdueInvoices[0].overdueDays} Days Past 30-Day Credit Limit
              </p>
              <p className="text-xs text-red-700 mt-0.5">
                Outstanding Principal: <strong>{formatINR(metrics.overdueInvoices[0].outstanding)}</strong> • Estimated Interest @ {metrics.overdueInvoices[0].interestRatePa}% p.a.: <strong>~{formatINR(metrics.overdueInvoices[0].estimatedInterest)}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveInvoiceId(metrics.overdueInvoices[0].id)}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shrink-0 shadow-xs"
          >
            Inspect & Record Payment →
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'ALL', label: `All Invoices (${metrics.filteredInvoices.length})` },
          { id: 'OVERDUE', label: `Overdue (${metrics.overdueInvoices.length})` },
          { id: 'DUE_SOON', label: `Due This Week (${metrics.dueThisWeekInvoices.length})` },
          { id: 'UNPAID', label: 'All Unpaid' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              filterStatus === tab.id
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Supplier Invoices Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Supplier & Material</th>
                <th className="py-3 px-4 font-semibold">Invoice No</th>
                <th className="py-3 px-4 font-semibold">Invoice / Due Date</th>
                <th className="py-3 px-4 font-semibold">Credit Window</th>
                <th className="py-3 px-4 font-semibold text-right">Invoice Amt</th>
                <th className="py-3 px-4 font-semibold text-right">Outstanding</th>
                <th className="py-3 px-4 font-semibold text-right">Est. Interest</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedInvoices.map(inv => {
                const sup = data.suppliers.find(s => s.id === inv.supplierId);
                const prj = data.projects.find(p => p.id === inv.projectId);
                return (
                  <tr key={inv.id} className={`hover:bg-slate-50 ${inv.overdueDays > 0 ? 'bg-red-50/20' : ''}`}>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{sup?.name}</p>
                      <p className="text-[11px] text-slate-500">{inv.category} • {prj?.name}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">{inv.invoiceNo}</td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="text-slate-600">Inv: {formatDate(inv.invoiceDate)}</p>
                      <p className="font-semibold text-slate-900">Due: {formatDate(inv.dueDate)}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      {inv.outstanding === 0 ? (
                        <span className="text-emerald-600 font-medium">Settled</span>
                      ) : inv.overdueDays > 0 ? (
                        <span className="text-red-600 font-bold">{inv.overdueDays} days overdue</span>
                      ) : (
                        <span className="text-amber-700 font-semibold">Due in {inv.daysUntilDue} days</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-slate-700 whitespace-nowrap">{formatINR(inv.totalAmount)}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900 whitespace-nowrap">{formatINR(inv.outstanding)}</td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {inv.estimatedInterest > 0 ? (
                        <div>
                          <span className="font-bold text-red-600">~{formatINR(inv.estimatedInterest)}</span>
                          <span className="block text-[10px] text-slate-400">@{inv.interestRatePa}% p.a.</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">₹0</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          inv.computedStatus === 'Paid' ? 'success' :
                          inv.computedStatus === 'Overdue' ? 'danger' :
                          inv.computedStatus === 'Due Soon' ? 'warning' : 'primary'
                        }
                      >
                        {inv.computedStatus}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setActiveInvoiceId(inv.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          inv.outstanding > 0
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {inv.outstanding > 0 ? 'Record Payment' : 'View Ledger'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* INVOICE DETAIL & PAYMENT MODAL */}
      <Modal
        open={Boolean(activeInvoice)}
        onClose={() => setActiveInvoiceId(null)}
        title={activeInvoice ? `Invoice ${activeInvoice.invoiceNo} — Credit & Payment Desk` : ''}
        subtitle={activeInvoice ? data.suppliers.find(s => s.id === activeInvoice.supplierId)?.name : ''}
        maxWidth="max-w-xl"
      >
        {activeInvoice && (
          <div className="space-y-4 text-xs">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
              <p className="text-slate-700 font-medium">{activeInvoice.description}</p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                <div>
                  <span className="text-slate-400 block">Invoice Total</span>
                  <span className="font-bold text-slate-900 text-sm">{formatINR(activeInvoice.totalAmount)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Already Paid</span>
                  <span className="font-bold text-emerald-700 text-sm">{formatINR(activeInvoice.paidAmount)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Balance Principal</span>
                  <span className="font-bold text-red-600 text-sm">{formatINR(activeInvoice.outstanding)}</span>
                </div>
              </div>
            </div>

            {/* Overdue Interest Estimator Box */}
            {activeInvoice.overdueDays > 0 && activeInvoice.outstanding > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-950 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Estimated Overdue Interest Calculator ({activeInvoice.overdueDays} Days Overdue)
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 items-center pt-1">
                  <div>
                    <label className="block text-[11px] text-amber-900 font-medium mb-1">Agreed Annual Rate (% p.a.)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={customRatePa ?? activeInvoice.interestRatePa}
                      onChange={e => setCustomRatePa(e.target.value)}
                      className="w-full bg-white border border-amber-300 rounded-lg px-2.5 py-1.5 font-semibold"
                    />
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-amber-200">
                    <span className="text-[10px] uppercase text-slate-500 block">Estimated Simple Interest</span>
                    <span className="text-base font-bold text-red-600">~{formatINR(simulatedInterest)}</span>
                  </div>
                </div>
                <p className="text-[11px] text-amber-800 leading-snug">
                  Note: Estimated interest is calculated on unpaid principal ({formatINR(activeInvoice.outstanding)}) × {customRatePa}% × {activeInvoice.overdueDays}/365 days. Subject to supplier commercial waiver/negotiation.
                </p>
              </div>
            )}

            {/* Past Payments History */}
            {activeInvoice.payments.length > 0 && (
              <div>
                <p className="font-bold text-slate-700 mb-1.5">Recorded Payments ({activeInvoice.payments.length})</p>
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                  {activeInvoice.payments.map(p => (
                    <div key={p.id} className="px-3 py-2 flex items-center justify-between bg-slate-50/50">
                      <div>
                        <span className="font-semibold text-slate-800">{formatDate(p.date)}</span>
                        <span className="text-slate-500 ml-2">{p.mode} ({p.ref})</span>
                      </div>
                      <span className="font-bold text-emerald-700">{formatINR(p.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Record Partial or Full Payment Form */}
            {activeInvoice.outstanding > 0 && (
              <form onSubmit={handleRecordSupplierPayment} className="space-y-3 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">Record Partial or Full Settlement</p>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Pay Amount (₹)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max={activeInvoice.outstanding}
                      value={paymentAmount}
                      onChange={e => setPaymentAmount(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Mode</label>
                    <select value={paymentMode} onChange={e => setPaymentMode(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                      <option value="RTGS">RTGS</option>
                      <option value="NEFT">NEFT</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Bank UTR Ref</label>
                    <input
                      type="text"
                      value={paymentRef}
                      onChange={e => setPaymentRef(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setPaymentAmount(String(Math.round(activeInvoice.outstanding / 2)))}
                    className="text-blue-600 font-semibold hover:underline"
                  >
                    Fill 50% Partial ({formatINR(Math.round(activeInvoice.outstanding / 2))})
                  </button>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setActiveInvoiceId(null)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium">Cancel</button>
                    <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                      Confirm Payment
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

// ============================================================================
// CASH FLOW & BUDGET COMPARISON MODULE
// ============================================================================

function CashFlowModule({ data, metrics, selectedProjectId }) {
  const budgetVsActualProjects = data.projects
    .filter(p => selectedProjectId === 'ALL' || p.id === selectedProjectId)
    .map(p => {
      const actual = p.id === 'PRJ-01' ? 544.8 : p.id === 'PRJ-02' ? 213.0 : 670.6;
      return {
        name: p.name,
        budgetCr: Number((p.budget / 100000).toFixed(1)),
        actualCr: actual,
      };
    });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Project Cash Flow & Budget Variance"
        subtitle="Compares sanctioned project budgets against cumulative construction disbursements and liquidity."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KpiCard title="Sanctioned Budget" value={formatINR(metrics.totalApprovedBudget, true)} subtitle="Approved across selected sites" icon={Landmark} accent="slate" />
        <KpiCard title="Cumulative Outflow" value={formatINR(metrics.totalConstructionSpend, true)} subtitle={`${Math.round((metrics.totalConstructionSpend / metrics.totalApprovedBudget) * 100)}% budget utilized`} icon={TrendingUp} accent="blue" />
        <KpiCard title="Unspent Budget Headroom" value={formatINR(Math.max(0, metrics.totalApprovedBudget - metrics.totalConstructionSpend), true)} subtitle="Remaining construction allocation" icon={ShieldCheck} accent="green" />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900 mb-1">Project-Wise Approved Budget vs Actual Spend (₹ Lakhs)</h3>
        <p className="text-xs text-slate-500 mb-4">Tracks budget discipline across MMR developments</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={budgetVsActualProjects} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis unit="L" tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => [`₹${v} Lakhs`, '']} />
              <Legend />
              <Bar dataKey="budgetCr" name="Sanctioned Budget (₹L)" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actualCr" name="Actual Spend (₹L)" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 5: CEMENT INVENTORY MANAGEMENT (Journey C)
// ============================================================================

function CementInventoryModule({ data, setData, metrics, selectedProjectId, showToast, addAuditLog }) {
  const [modalType, setModalType] = useState(null); // 'GRN' | 'ISSUE' | null
  const [projectId, setProjectId] = useState(selectedProjectId === 'ALL' ? 'PRJ-01' : selectedProjectId);
  const [brand, setBrand] = useState('UltraTech OPC 53');
  const [bags, setBags] = useState('200');
  const [damagedBags, setDamagedBags] = useState('0');
  const [party, setParty] = useState('UltraBuild Cement Distributors');
  const [activity, setActivity] = useState('Tower A Godown Receipt against PO-CEM-041');

  const openModal = (type) => {
    setModalType(type);
    if (type === 'GRN') {
      setBags('200');
      setDamagedBags('0');
      setParty('UltraBuild Cement Distributors');
      setActivity('Tower A Godown Receipt against PO-CEM-041');
    } else {
      setBags('85');
      setDamagedBags('0');
      setParty('Morya RCC & Shuttering Works');
      setActivity('Tower A 9th Floor Slab Concreting');
    }
  };

  const handleMovementSubmit = (e) => {
    e.preventDefault();
    const numBags = Number(bags);
    const numDamaged = modalType === 'GRN' ? Number(damagedBags || 0) : 0;

    if (!numBags || numBags <= 0) {
      showToast('Enter a valid number of bags.', 'error');
      return;
    }
    if (modalType === 'GRN' && numDamaged >= numBags) {
      showToast('Damaged bags cannot exceed total received bags.', 'error');
      return;
    }
    if (modalType === 'ISSUE' && numBags > metrics.expectedCementStock) {
      showToast(`Cannot issue ${numBags} bags. Only ${metrics.expectedCementStock} bags available in site godown!`, 'error');
      return;
    }

    const newMove = {
      id: `CM-${Date.now().toString().slice(-4)}`,
      projectId,
      date: TODAY_ISO,
      type: modalType === 'GRN' ? 'GRN Receipt' : 'Site Issue',
      refNo: modalType === 'GRN' ? `GRN-2026-${Math.floor(120 + Math.random() * 80)}` : `ISS-2026-${Math.floor(320 + Math.random() * 80)}`,
      brand,
      bags: numBags,
      damagedBags: numDamaged,
      contractorOrSupplier: party,
      activity,
      verifiedBy: 'Er. Siddharth Joshi'
    };

    setData(prev => ({
      ...prev,
      cementInventory: {
        ...prev.cementInventory,
        movements: [newMove, ...prev.cementInventory.movements]
      }
    }));

    addAuditLog(`${newMove.type}: ${numBags} bags (${brand}) — ${newMove.refNo}`);
    showToast(`${newMove.type} recorded (${numBags} bags). Closing cement stock updated!`);
    setModalType(null);
  };

  const variance = data.cementInventory.physicalVerifiedStock - metrics.expectedCementStock;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Cement Stock & GRN Traceability"
        subtitle="Tracks cement bags from Purchase Order & Goods Received Note (GRN) through contractor floor-wise issues."
        actions={
          <>
            <button
              onClick={() => openModal('GRN')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4" /> Record GRN Delivery
            </button>
            <button
              onClick={() => openModal('ISSUE')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
            >
              <ArrowUpRight className="w-4 h-4" /> Issue Bags to Contractor
            </button>
          </>
        }
      />

      {/* Stock KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard title="Opening Stock" value={`${data.cementInventory.openingStock} Bags`} subtitle="Month opening balance" icon={Package} accent="slate" />
        <KpiCard title="Total GRN Received" value={`+${metrics.cemReceipts} Bags`} subtitle="Net usable bags received" icon={CheckCircle2} accent="green" />
        <KpiCard title="Total Site Issued" value={`-${metrics.cemIssued} Bags`} subtitle="Issued to RCC & Masonry" icon={HardHat} accent="blue" />
        <KpiCard
          title="Expected Closing Stock"
          value={`${metrics.expectedCementStock} Bags`}
          subtitle={`Reorder level: ${data.cementInventory.reorderLevel} bags`}
          icon={AlertTriangle}
          accent={metrics.expectedCementStock < data.cementInventory.reorderLevel ? 'amber' : 'green'}
        />
        <KpiCard
          title="Physical Audit Variance"
          value={`${variance >= 0 ? '+' : ''}${variance} Bags`}
          subtitle={`Last physical count: ${data.cementInventory.physicalVerifiedStock}`}
          icon={ClipboardList}
          accent={Math.abs(variance) > 15 ? 'red' : 'slate'}
        />
      </div>

      {/* Low Stock Alert Banner */}
      {metrics.expectedCementStock < data.cementInventory.reorderLevel && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-900">
              <strong>Low Stock Warning:</strong> Site stock ({metrics.expectedCementStock} bags) is below the <strong>{data.cementInventory.reorderLevel}-bag</strong> minimum threshold. Record pending delivery against PO-CEM-041 to replenish.
            </p>
          </div>
          <button
            onClick={() => openModal('GRN')}
            className="px-3.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 shrink-0"
          >
            Receive 200 Bags GRN
          </button>
        </div>
      )}

      {/* Cement Movement Ledger */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Cement Movement & GRN Register</h3>
          <button
            onClick={() => exportToCSV('Cement_Stock_Register', data.cementInventory.movements)}
            className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Export Register
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Voucher / GRN</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Brand & Grade</th>
                <th className="py-3 px-4 font-semibold">Supplier / Contractor</th>
                <th className="py-3 px-4 font-semibold">Work Activity</th>
                <th className="py-3 px-4 font-semibold text-right">Net Bags</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.cementInventory.movements
                .filter(m => selectedProjectId === 'ALL' || m.projectId === selectedProjectId)
                .map(m => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">{formatDate(m.date)}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-800">{m.refNo}</td>
                    <td className="py-3 px-4">
                      <Badge variant={m.type === 'GRN Receipt' ? 'success' : 'primary'}>{m.type}</Badge>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">{m.brand}</td>
                    <td className="py-3 px-4 text-slate-700">{m.contractorOrSupplier}</td>
                    <td className="py-3 px-4 text-slate-500">{m.activity}</td>
                    <td className={`py-3 px-4 text-right font-bold ${m.type === 'GRN Receipt' ? 'text-emerald-700' : 'text-blue-700'}`}>
                      {m.type === 'GRN Receipt' ? `+${m.bags - m.damagedBags}` : `-${m.bags}`} Bags
                      {m.damagedBags > 0 && <span className="block text-[10px] text-red-500">({m.damagedBags} damaged)</span>}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* GRN / Issue Modal */}
      <Modal
        open={Boolean(modalType)}
        onClose={() => setModalType(null)}
        title={modalType === 'GRN' ? 'Record Cement Delivery (GRN)' : 'Issue Cement Bags to Site Work'}
        subtitle={modalType === 'GRN' ? 'Verify delivered bags & damaged count to update godown stock.' : `Available Stock: ${metrics.expectedCementStock} Bags`}
      >
        <form onSubmit={handleMovementSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Project Site</label>
              <select value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                {data.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Brand & Grade</label>
              <select value={brand} onChange={e => setBrand(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="UltraTech OPC 53">UltraTech OPC 53 Grade</option>
                <option value="Ambuja PPC">Ambuja PPC</option>
                <option value="ACC Suraksha">ACC Suraksha</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {modalType === 'GRN' ? 'Total Bags Received' : 'Bags to Issue'}
              </label>
              <input type="number" required min="1" value={bags} onChange={e => setBags(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold" />
            </div>
            {modalType === 'GRN' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Damaged / Torn Bags</label>
                <input type="number" min="0" value={damagedBags} onChange={e => setDamagedBags(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            )}
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {modalType === 'GRN' ? 'Supplier Name' : 'Receiving Contractor'}
            </label>
            <input type="text" required value={party} onChange={e => setParty(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Floor / Structural Activity</label>
            <input type="text" required value={activity} onChange={e => setActivity(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">
              {modalType === 'GRN' ? 'Generate GRN & Update Stock' : 'Confirm Site Issue'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// MODULE 6: WATER TANKER TRACKING & VERIFICATION (Journey D)
// ============================================================================

function WaterTankerModule({ data, setData, metrics, selectedProjectId, currentUser, showToast, addAuditLog }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [projectId, setProjectId] = useState(selectedProjectId === 'ALL' ? 'PRJ-01' : selectedProjectId);
  const [supplier, setSupplier] = useState('Varsha Water Tanker Services');
  const [vehicleNo, setVehicleNo] = useState('MH-05-BN-6410');
  const [capacity, setCapacity] = useState('10000');
  const [rate, setRate] = useState('1500');

  const filteredTankers = data.waterTankers.filter(t => selectedProjectId === 'ALL' || t.projectId === selectedProjectId);

  const handleCreateOrder = (e) => {
    e.preventDefault();
    const newOrder = {
      id: `WTK-${Date.now().toString().slice(-3)}`,
      projectId,
      supplier,
      vehicleNo: vehicleNo.toUpperCase(),
      capacityLiters: Number(capacity),
      date: TODAY_ISO,
      time: '05:30 PM',
      rate: Number(rate),
      status: 'Pending Verification',
      receivedLiters: 0,
      verifiedBy: '',
      proofNote: 'Scheduled dispatch — awaiting gate arrival'
    };
    setData(prev => ({
      ...prev,
      waterTankers: [newOrder, ...prev.waterTankers]
    }));
    addAuditLog(`Created water tanker order ${newOrder.id} (${newOrder.vehicleNo})`);
    showToast(`Water tanker order ${newOrder.id} logged as Pending Verification.`);
    setModalOpen(false);
  };

  const handleConfirmDelivery = (tanker) => {
    setData(prev => ({
      ...prev,
      waterTankers: prev.waterTankers.map(t =>
        t.id === tanker.id
          ? {
              ...t,
              status: 'Delivered',
              receivedLiters: t.capacityLiters,
              verifiedBy: currentUser,
              proofNote: `Verified at gate by ${currentUser} (06 Dec 2026)`
            }
          : t
      )
    }));
    addAuditLog(`Verified water tanker ${tanker.id} (${tanker.vehicleNo}, ${tanker.capacityLiters} L)`);
    showToast(`Tanker ${tanker.vehicleNo} verified! Water volume & daily tally updated.`);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Water Tanker Supply & Gate Verification"
        subtitle="Prevents duplicate billing and unverified trips by requiring Site Engineer sign-off on every tanker capacity."
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" /> Log Tanker Order
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Tankers Delivered Today" value={`${metrics.tankersDeliveredToday.length} Trips`} subtitle="Verified at site gate" icon={Truck} accent="green" />
        <KpiCard title="Pending Verification" value={`${metrics.tankersPending.length} Trips`} subtitle="Awaiting engineer dipstick check" icon={Clock} accent={metrics.tankersPending.length > 0 ? 'amber' : 'green'} />
        <KpiCard title="Total Verified Water" value={`${(metrics.totalWaterReceivedLiters / 1000).toFixed(1)} KL`} subtitle={`${metrics.totalWaterReceivedLiters.toLocaleString('en-IN')} Liters`} icon={Droplets} accent="blue" />
        <KpiCard title="Verified Water Spend" value={formatINR(metrics.totalWaterExpense)} subtitle="Billable to tanker vendors" icon={IndianRupee} accent="slate" />
      </div>

      {/* Tankers Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Tanker Trip & Verification Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Trip ID & Date</th>
                <th className="py-3 px-4 font-semibold">Project</th>
                <th className="py-3 px-4 font-semibold">Supplier & Vehicle No</th>
                <th className="py-3 px-4 font-semibold text-right">Capacity</th>
                <th className="py-3 px-4 font-semibold text-right">Trip Rate</th>
                <th className="py-3 px-4 font-semibold">Verification Proof</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTankers.map(t => {
                const prj = data.projects.find(p => p.id === t.projectId);
                return (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-bold text-slate-900">{t.id}</p>
                      <p className="text-[11px] text-slate-500">{formatDate(t.date)} • {t.time}</p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">{prj?.name}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{t.supplier}</p>
                      <p className="font-mono text-[11px] text-blue-700">{t.vehicleNo}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-slate-800">{t.capacityLiters.toLocaleString('en-IN')} L</td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900">{formatINR(t.rate)}</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <p>{t.proofNote}</p>
                      {t.verifiedBy && <p className="text-[11px] text-emerald-700 font-medium">Signed: {t.verifiedBy}</p>}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={t.status === 'Delivered' ? 'success' : 'warning'}>{t.status}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {t.status !== 'Delivered' ? (
                        <button
                          onClick={() => handleConfirmDelivery(t)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Verify Delivery
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-4 h-4" /> Verified
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Tanker Order Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Water Tanker Dispatch" subtitle="Creates a pending delivery entry for site engineer verification.">
        <form onSubmit={handleCreateOrder} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Project Site</label>
              <select value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                {data.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tanker Vendor</label>
              <select value={supplier} onChange={e => setSupplier(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="Varsha Water Tanker Services">Varsha Water Tanker Services</option>
                <option value="Shree Ganesh Water Supply">Shree Ganesh Water Supply</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vehicle Number</label>
              <input type="text" required value={vehicleNo} onChange={e => setVehicleNo(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 uppercase font-mono" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Capacity (Liters)</label>
              <select value={capacity} onChange={e => setCapacity(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="10000">10,000 Liters</option>
                <option value="12000">12,000 Liters</option>
                <option value="20000">20,000 Liters</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Rate (₹)</label>
              <input type="number" required value={rate} onChange={e => setRate(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">Create Order</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// MODULE 7: CONTRACTORS & LABOUR ATTENDANCE
// ============================================================================

function ContractorsLabourModule({ data, setData, selectedProjectId, showToast, addAuditLog }) {
  const handleApproveRaBill = (contractor) => {
    setData(prev => ({
      ...prev,
      contractors: prev.contractors.map(c =>
        c.id === contractor.id
          ? {
              ...c,
              billedAmount: c.billedAmount + c.pendingRaBill,
              pendingRaBill: 0,
              status: 'RA Bill Approved — Queued for Payment'
            }
          : c
      )
    }));
    addAuditLog(`Approved RA Bill of ${formatINR(contractor.pendingRaBill)} for ${contractor.name}`);
    showToast(`RA Bill (${formatINR(contractor.pendingRaBill)}) approved for ${contractor.name}!`);
  };

  const toggleAttendance = (workerId) => {
    setData(prev => ({
      ...prev,
      workers: prev.workers.map(w =>
        w.id === workerId
          ? { ...w, presentToday: !w.presentToday, daysWorkedWeek: !w.presentToday ? w.daysWorkedWeek + 1 : Math.max(0, w.daysWorkedWeek - 1) }
          : w
      )
    }));
    showToast('Daily muster attendance updated.', 'info');
  };

  const filteredContractors = data.contractors.filter(c => selectedProjectId === 'ALL' || c.projectId === selectedProjectId);
  const filteredWorkers = data.workers.filter(w => selectedProjectId === 'ALL' || w.projectId === selectedProjectId);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Contractors, RA Bills & Daily Labour Muster"
        subtitle="Tracks work orders, 5% retention deductions, Running Account (RA) bills & site-wise daily wage attendance."
      />

      {/* Contractor Work Orders */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Contractor Work Orders & Running Account (RA) Bills</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Contractor & Trade</th>
                <th className="py-3 px-4 font-semibold text-right">Work Order Value</th>
                <th className="py-3 px-4 font-semibold text-center">Progress</th>
                <th className="py-3 px-4 font-semibold text-right">Paid to Date</th>
                <th className="py-3 px-4 font-semibold text-right">5% Retention Held</th>
                <th className="py-3 px-4 font-semibold text-right">Pending RA Bill</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredContractors.map(c => {
                const retentionHeld = Math.round(c.billedAmount * (c.retentionPct / 100));
                return (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{c.name}</p>
                      <p className="text-[11px] text-slate-500">{c.trade} • {c.workOrderNo}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-slate-800">{formatINR(c.contractValue)}</td>
                    <td className="py-3.5 px-4 text-center"><Badge variant="primary">{c.completedPct}%</Badge></td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-700">{formatINR(c.paidAmount)}</td>
                    <td className="py-3.5 px-4 text-right text-slate-600">{formatINR(retentionHeld)}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-amber-700">
                      {c.pendingRaBill > 0 ? formatINR(c.pendingRaBill) : '₹0'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {c.pendingRaBill > 0 ? (
                        <button
                          onClick={() => handleApproveRaBill(c)}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                        >
                          Approve RA Bill
                        </button>
                      ) : (
                        <Badge variant="success">{c.status}</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daily Labour Muster */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Departmental Labour Muster — Today (06 Dec 2026)</h3>
            <p className="text-xs text-slate-500">Tap attendance badge to toggle Present / Absent</p>
          </div>
          <Badge variant="primary">
            Present Today: {filteredWorkers.filter(w => w.presentToday).length} / {filteredWorkers.length}
          </Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Worker Name</th>
                <th className="py-3 px-4 font-semibold">Skill Category</th>
                <th className="py-3 px-4 font-semibold text-right">Daily Wage</th>
                <th className="py-3 px-4 font-semibold text-center">Week Days</th>
                <th className="py-3 px-4 font-semibold text-right">Kharchi / Advance</th>
                <th className="py-3 px-4 font-semibold text-right">Net Weekly Payable</th>
                <th className="py-3 px-4 font-semibold text-center">Today Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredWorkers.map(w => {
                const netPayable = Math.max(0, w.dailyWage * w.daysWorkedWeek - w.advance);
                return (
                  <tr key={w.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">{w.name}</td>
                    <td className="py-3 px-4 text-slate-600">{w.category}</td>
                    <td className="py-3 px-4 text-right font-medium">{formatINR(w.dailyWage)}/day</td>
                    <td className="py-3 px-4 text-center font-semibold">{w.daysWorkedWeek}d</td>
                    <td className="py-3 px-4 text-right text-amber-700">{formatINR(w.advance)}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">{formatINR(netPayable)}</td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => toggleAttendance(w.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                          w.presentToday
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {w.presentToday ? 'Present' : 'Absent'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 8: DAILY SITE PROGRESS REPORTS (DPR)
// ============================================================================

function DailySiteReportsModule({ data, setData, selectedProjectId, currentUser, showToast, addAuditLog }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [projectId, setProjectId] = useState(selectedProjectId === 'ALL' ? 'PRJ-01' : selectedProjectId);
  const [milestone, setMilestone] = useState('Tower A — 9th Floor Slab Concreting Prep');
  const [activities, setActivities] = useState('Completed electrical slab conduit checking and steel bar spacing audit.');
  const [workersCount, setWorkersCount] = useState('56');
  const [cementConsumed, setCementConsumed] = useState('95');
  const [tankersReceived, setTankersReceived] = useState('2');
  const [issues, setIssues] = useState('None — ready for tomorrow morning pour.');

  const handleSubmitDpr = (e) => {
    e.preventDefault();
    const newDpr = {
      id: `DPR-${Date.now().toString().slice(-4)}`,
      projectId,
      date: TODAY_ISO,
      engineer: currentUser,
      milestone,
      activities,
      workersCount: Number(workersCount),
      cementConsumed: Number(cementConsumed),
      tankersReceived: Number(tankersReceived),
      issues,
      status: 'Submitted'
    };
    setData(prev => ({ ...prev, dprReports: [newDpr, ...prev.dprReports] }));
    addAuditLog(`Submitted Daily Progress Report ${newDpr.id}`);
    showToast('Daily Progress Report submitted & synced with Owner Dashboard.');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Daily Site Progress Reports (DPR)"
        subtitle="Structured evening site log capturing labour strength, cement & water usage, milestone progress, and bottlenecks."
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" /> Submit Today's DPR
          </button>
        }
      />

      <div className="space-y-4">
        {data.dprReports
          .filter(r => selectedProjectId === 'ALL' || r.projectId === selectedProjectId)
          .map(r => {
            const prj = data.projects.find(p => p.id === r.projectId);
            return (
              <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-600">{r.id}</span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs font-bold text-slate-900">{prj?.name}</span>
                      <Badge variant="success">{r.status}</Badge>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{r.milestone}</h4>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p className="font-semibold text-slate-800">{formatDate(r.date)}</p>
                    <p>Logged by {r.engineer}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{r.activities}</p>
                <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200/70 text-xs">
                  <div><span className="text-slate-400 block">Site Labour Strength</span><strong className="text-slate-900">{r.workersCount} Workers</strong></div>
                  <div><span className="text-slate-400 block">Cement Consumed</span><strong className="text-slate-900">{r.cementConsumed} Bags</strong></div>
                  <div><span className="text-slate-400 block">Water Tankers</span><strong className="text-slate-900">{r.tankersReceived} Tankers</strong></div>
                </div>
                <div className="text-xs flex items-start gap-2 text-amber-800 bg-amber-50/70 px-3 py-2 rounded-lg border border-amber-200/70">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span><strong>Site Remarks / Delays:</strong> {r.issues}</span>
                </div>
              </div>
            );
          })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Submit Daily Site Progress Report" subtitle="Updates site timeline for Builder Owner review.">
        <form onSubmit={handleSubmitDpr} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Project Site</label>
            <select value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
              {data.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Active Construction Milestone</label>
            <input type="text" required value={milestone} onChange={e => setMilestone(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-semibold" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Executed Work Summary</label>
            <textarea rows={2} required value={activities} onChange={e => setActivities(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Workers Count</label>
              <input type="number" required value={workersCount} onChange={e => setWorkersCount(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Cement (Bags)</label>
              <input type="number" required value={cementConsumed} onChange={e => setCementConsumed(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tankers Used</label>
              <input type="number" required value={tankersReceived} onChange={e => setTankersReceived(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Issues / Hindrances</label>
            <input type="text" value={issues} onChange={e => setIssues(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">Publish DPR</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// MODULE 9A: REAL ESTATE LEAD CRM PIPELINE
// ============================================================================

const LEAD_STAGES = ['New Lead', 'Contacted', 'Site Visit', 'Negotiation', 'Booking'];

function SalesCrmModule({ data, setData, selectedProjectId, showToast, addAuditLog }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('+91 98205 ');
  const [leadSource, setLeadSource] = useState('Channel Partner');
  const [leadProject, setLeadProject] = useState('PRJ-01');
  const [leadInterest, setLeadInterest] = useState('2 BHK (685 sq.ft)');
  const [leadBudget, setLeadBudget] = useState('4850000');

  const handleCreateLead = (e) => {
    e.preventDefault();
    if (!leadName.trim()) return;
    const newLead = {
      id: `LD-${Date.now().toString().slice(-3)}`,
      name: leadName,
      phone: leadPhone,
      email: 'prospect@demo.in',
      source: leadSource,
      projectId: leadProject,
      interest: leadInterest,
      budget: Number(leadBudget),
      stage: 'New Lead',
      executive: 'Pooja Nair',
      followUp: '2026-12-08',
      notes: 'New inquiry captured via CRM desk'
    };
    setData(prev => ({ ...prev, leads: [newLead, ...prev.leads] }));
    addAuditLog(`Created new sales inquiry: ${leadName}`);
    showToast(`Added ${leadName} to New Lead pipeline.`);
    setLeadName('');
    setModalOpen(false);
  };

  const advanceStage = (lead) => {
    const idx = LEAD_STAGES.indexOf(lead.stage);
    if (idx < LEAD_STAGES.length - 1) {
      const nextStage = LEAD_STAGES[idx + 1];
      setData(prev => ({
        ...prev,
        leads: prev.leads.map(l => l.id === lead.id ? { ...l, stage: nextStage } : l)
      }));
      showToast(`Moved ${lead.name} to "${nextStage}"`, 'info');
    }
  };

  const filteredLeads = data.leads.filter(l => selectedProjectId === 'ALL' || l.projectId === selectedProjectId);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Real Estate Sales CRM Pipeline"
        subtitle="Kanban inquiry tracker from property portal / channel partner walk-in to site visit and token booking."
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" /> Add Inquiry
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {LEAD_STAGES.map(stage => {
          const stageLeads = filteredLeads.filter(l => l.stage === stage);
          return (
            <div key={stage} className="bg-slate-100/80 rounded-xl border border-slate-200 p-3 flex flex-col min-h-[360px]">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-xs font-bold text-slate-800">{stage}</h3>
                <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-700">
                  {stageLeads.length}
                </span>
              </div>
              <div className="space-y-2.5 flex-1">
                {stageLeads.map(lead => {
                  const prj = data.projects.find(p => p.id === lead.projectId);
                  return (
                    <div key={lead.id} className="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs space-y-2">
                      <div className="flex items-start justify-between gap-1">
                        <p className="text-xs font-bold text-slate-900">{lead.name}</p>
                        <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{lead.interest.split(' ')[0]} BHK</span>
                      </div>
                      <p className="text-[11px] text-slate-500">{prj?.name} • {lead.source}</p>
                      <p className="text-[11px] text-slate-600 line-clamp-2">{lead.notes}</p>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700">{formatINR(lead.budget, true)}</span>
                        {stage !== 'Booking' && (
                          <button
                            onClick={() => advanceStage(lead)}
                            className="text-blue-600 font-semibold hover:underline flex items-center gap-0.5"
                          >
                            Advance <ChevronRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Capture New Property Inquiry" subtitle="Assign to sales executive & schedule follow-up.">
        <form onSubmit={handleCreateLead} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Prospect Full Name</label>
            <input type="text" required placeholder="e.g. Amit & Priya Kulkarni" value={leadName} onChange={e => setLeadName(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mobile Number</label>
              <input type="text" required value={leadPhone} onChange={e => setLeadPhone(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Lead Source</label>
              <select value={leadSource} onChange={e => setLeadSource(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="Channel Partner">Channel Partner</option>
                <option value="99acres / MagicBricks">99acres / MagicBricks</option>
                <option value="Site Walk-in">Site Walk-in</option>
                <option value="Referral">Customer Referral</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Project</label>
              <select value={leadProject} onChange={e => setLeadProject(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                {data.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Configuration</label>
              <select value={leadInterest} onChange={e => setLeadInterest(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="1 BHK (465 sq.ft)">1 BHK (465 sq.ft)</option>
                <option value="2 BHK (685 sq.ft)">2 BHK (685 sq.ft)</option>
                <option value="3 BHK (920 sq.ft)">3 BHK (920 sq.ft)</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">Save Lead</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// MODULE 9B: VISUAL FLAT INVENTORY & BOOKING WORKFLOW (Journey F)
// ============================================================================

function FlatInventoryBookingModule({ data, setData, selectedProjectId, showToast, addAuditLog }) {
  const [selectedFlat, setSelectedFlat] = useState(null);
  const [buyerName, setBuyerName] = useState('Dr. Aniket Kulkarni');
  const [buyerPhone, setBuyerPhone] = useState('+91 98203 61209');
  const [buyerPan, setBuyerPan] = useState('ABCDE9988Z (Demo)');
  const [bookingAmount, setBookingAmount] = useState('500000');

  const filteredFlats = data.flats.filter(f => selectedProjectId === 'ALL' || f.projectId === selectedProjectId);

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (!selectedFlat || selectedFlat.status === 'Sold') return;
    const token = Number(bookingAmount);
    if (!token || token <= 0) {
      showToast('Enter a valid token booking amount.', 'error');
      return;
    }

    const newCustomerId = `CUST-${Date.now().toString().slice(-3)}`;
    const newCustomer = {
      id: newCustomerId,
      name: buyerName,
      phone: buyerPhone,
      email: 'new.buyer@demo.in',
      pan: buyerPan,
      projectId: selectedFlat.projectId,
      flatId: selectedFlat.id,
      unitNo: selectedFlat.unitNo,
      bookingDate: TODAY_ISO,
      agreementValue: selectedFlat.price,
      paidAmount: token,
      kycStatus: 'Collected',
      agreementStatus: 'Allotment Letter Issued',
      bankLoan: 'In Process',
      nextMilestone: 'Agreement Execution (20%)',
      nextInstalmentAmount: Math.max(0, Math.round(selectedFlat.price * 0.2) - token),
      nextDueDate: '2026-12-26',
      overdueAmount: 0,
      receipts: [
        { id: `RCP-${Date.now().toString().slice(-3)}`, date: TODAY_ISO, stage: 'Token Booking Receipt', amount: token, mode: 'RTGS / Cheque' }
      ]
    };

    setData(prev => ({
      ...prev,
      flats: prev.flats.map(f =>
        f.id === selectedFlat.id ? { ...f, status: 'Sold', customerId: newCustomerId } : f
      ),
      customers: [newCustomer, ...prev.customers]
    }));

    addAuditLog(`Booked Flat ${selectedFlat.unitNo} for ${buyerName} (Token: ${formatINR(token)})`);
    showToast(`Flat ${selectedFlat.unitNo} booked for ${buyerName}! Inventory & Customer Ledger updated.`);
    setSelectedFlat(null);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Visual Building Flat Matrix & Booking Desk"
        subtitle="Click any Available or Reserved apartment to inspect carpet area, all-inclusive price, and execute a live booking."
        actions={
          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-xs bg-emerald-500" /> Available</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-xs bg-amber-400" /> Reserved</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-xs bg-slate-800" /> Sold / Booked</span>
          </div>
        }
      />

      {/* Interactive Flat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredFlats.map(flat => {
          const prj = data.projects.find(p => p.id === flat.projectId);
          const owner = data.customers.find(c => c.id === flat.customerId);
          const cardStyle =
            flat.status === 'Sold'
              ? 'bg-slate-900 text-white border-slate-800'
              : flat.status === 'Reserved'
              ? 'bg-amber-50/70 text-slate-900 border-amber-300 hover:border-amber-500'
              : 'bg-white text-slate-900 border-emerald-300 hover:border-blue-500 hover:shadow-md';

          return (
            <button
              key={flat.id}
              onClick={() => setSelectedFlat(flat)}
              className={`text-left rounded-xl border p-4 transition-all flex flex-col justify-between ${cardStyle}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold">{flat.unitNo}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    flat.status === 'Sold'
                      ? 'bg-slate-700 text-slate-200'
                      : flat.status === 'Reserved'
                      ? 'bg-amber-200 text-amber-950'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {flat.status}
                  </span>
                </div>
                <p className={`text-[11px] mt-0.5 ${flat.status === 'Sold' ? 'text-slate-400' : 'text-slate-500'}`}>
                  {prj?.name} • {flat.tower} (Floor {flat.floor})
                </p>
                <div className="mt-3 pt-2.5 border-t border-current/10 flex items-center justify-between text-xs">
                  <span>{flat.config} ({flat.carpetArea} sq.ft)</span>
                  <span className="font-bold">{formatINR(flat.price, true)}</span>
                </div>
              </div>
              <div className="mt-3 text-[11px]">
                {flat.status === 'Sold' ? (
                  <span className="text-emerald-400 font-medium truncate block">Booked: {owner?.name || 'Allotted'}</span>
                ) : (
                  <span className="text-blue-600 font-semibold">Click to Book Flat →</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Booking Modal */}
      <Modal
        open={Boolean(selectedFlat)}
        onClose={() => setSelectedFlat(null)}
        title={selectedFlat ? `Unit ${selectedFlat.unitNo} — ${selectedFlat.config} (${selectedFlat.carpetArea} sq.ft)` : ''}
        subtitle={selectedFlat ? `${data.projects.find(p => p.id === selectedFlat.projectId)?.name} • Agreement Value: ${formatINR(selectedFlat.price)}` : ''}
      >
        {selectedFlat && (
          selectedFlat.status === 'Sold' ? (
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-slate-100 border border-slate-200">
                <p className="font-bold text-slate-900">Unit Already Booked & Locked</p>
                <p className="text-slate-600 mt-1">
                  Allotted to: <strong>{data.customers.find(c => c.id === selectedFlat.customerId)?.name || 'Registered Customer'}</strong>
                </p>
                <p className="text-slate-500 mt-1">Duplicate bookings are prevented by system lock rules.</p>
              </div>
              <div className="flex justify-end">
                <button onClick={() => setSelectedFlat(null)} className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold">Close</button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleConfirmBooking} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Applicant / Buyer Name</label>
                <input type="text" required value={buyerName} onChange={e => setBuyerName(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-semibold" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile Number</label>
                  <input type="text" required value={buyerPhone} onChange={e => setBuyerPhone(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">PAN Number (Demo)</label>
                  <input type="text" required value={buyerPan} onChange={e => setBuyerPan(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Token Booking Amount (₹)</label>
                <input type="number" required min="50000" max={selectedFlat.price} value={bookingAmount} onChange={e => setBookingAmount(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold text-emerald-700" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setSelectedFlat(null)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">
                  Confirm Flat Booking
                </button>
              </div>
            </form>
          )
        )}
      </Modal>
    </div>
  );
}

// ============================================================================
// MODULE 10A: CUSTOMER LEDGER & SLAB DEMAND TRACKER (Builder View)
// ============================================================================

function CustomerLedgerModule({ data, setData, selectedProjectId, showToast, addAuditLog }) {
  const filteredCustomers = data.customers.filter(c => selectedProjectId === 'ALL' || c.projectId === selectedProjectId);

  const handleRecordInstalment = (cust) => {
    const amt = cust.overdueAmount > 0 ? cust.overdueAmount : cust.nextInstalmentAmount;
    if (!amt || amt <= 0) return;

    const newReceipt = {
      id: `RCP-${Date.now().toString().slice(-3)}`,
      date: TODAY_ISO,
      stage: cust.nextMilestone,
      amount: amt,
      mode: 'RTGS / Home Loan Disbursement'
    };

    setData(prev => ({
      ...prev,
      customers: prev.customers.map(c =>
        c.id === cust.id
          ? {
              ...c,
              paidAmount: c.paidAmount + amt,
              overdueAmount: 0,
              nextInstalmentAmount: 0,
              nextMilestone: 'All Current Slab Demands Cleared',
              receipts: [...c.receipts, newReceipt]
            }
          : c
      )
    }));

    addAuditLog(`Recorded customer instalment of ${formatINR(amt)} from ${cust.name} (${cust.unitNo})`);
    showToast(`Recorded ${formatINR(amt)} receipt from ${cust.name}. Overdue demand cleared!`);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Customer Ledger, KYC & Construction-Linked Payment Schedule"
        subtitle="Monitors agreement values, bank loan disbursements, slab demand notices, and overdue customer instalments."
      />

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Customer & Unit</th>
                <th className="py-3 px-4 font-semibold">KYC & Agreement</th>
                <th className="py-3 px-4 font-semibold text-right">Agreement Value</th>
                <th className="py-3 px-4 font-semibold text-right">Received</th>
                <th className="py-3 px-4 font-semibold text-right">Balance</th>
                <th className="py-3 px-4 font-semibold">Next / Overdue Demand</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.map(c => {
                const prj = data.projects.find(p => p.id === c.projectId);
                const bal = Math.max(0, c.agreementValue - c.paidAmount);
                return (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{c.name}</p>
                      <p className="text-[11px] text-slate-500">{prj?.name} • <strong>Flat {c.unitNo}</strong></p>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant="success">{c.agreementStatus}</Badge>
                      <p className="text-[11px] text-slate-500 mt-1">{c.bankLoan}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold">{formatINR(c.agreementValue)}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-700">{formatINR(c.paidAmount)}</td>
                    <td className="py-3.5 px-4 text-right font-medium text-slate-700">{formatINR(bal)}</td>
                    <td className="py-3.5 px-4">
                      {c.overdueAmount > 0 ? (
                        <div>
                          <Badge variant="danger">Overdue: {formatINR(c.overdueAmount)}</Badge>
                          <p className="text-[11px] text-red-600 mt-0.5">{c.nextMilestone}</p>
                        </div>
                      ) : c.nextInstalmentAmount > 0 ? (
                        <div>
                          <span className="font-semibold text-slate-800">{formatINR(c.nextInstalmentAmount)}</span>
                          <p className="text-[11px] text-slate-500">Due {formatDate(c.nextDueDate)}</p>
                        </div>
                      ) : (
                        <Badge variant="success">Up to Date</Badge>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {(c.overdueAmount > 0 || c.nextInstalmentAmount > 0) && (
                        <button
                          onClick={() => handleRecordInstalment(c)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Record Receipt
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 10B: CUSTOMER & RESIDENT SELF-SERVICE PORTAL (Journey I)
// ============================================================================

function CustomerResidentPortalModule({ data, setData, showToast, addAuditLog, onSwitchToManager }) {
  // Scoped strictly to Adv. Shrikant Gokhale (CUST-06, Flat A-101, Lakefront Enclave)
  const resident = data.customers.find(c => c.id === 'CUST-06') || data.customers[0];
  const myBill = data.society.maintenanceBills.find(b => b.flatNo === 'A-101');
  const myComplaints = data.society.complaints.filter(c => c.flatNo === 'A-101');

  const [compCategory, setCompCategory] = useState('Water leakage');
  const [compTitle, setCompTitle] = useState('');
  const [compDesc, setCompDesc] = useState('');

  const handlePayMyBill = () => {
    if (!myBill || myBill.status === 'Paid') return;
    setData(prev => ({
      ...prev,
      society: {
        ...prev.society,
        maintenanceBills: prev.society.maintenanceBills.map(b =>
          b.id === myBill.id ? { ...b, paidAmount: b.totalPayable, status: 'Paid' } : b
        )
      }
    }));
    addAuditLog(`Resident paid maintenance bill ${myBill.id} (${formatINR(myBill.totalPayable)})`);
    showToast(`Demo payment of ${formatINR(myBill.totalPayable)} recorded for Flat A-101!`);
  };

  const handleRaiseComplaint = (e) => {
    e.preventDefault();
    if (!compTitle.trim()) return;
    const newCmp = {
      id: `CMP-${Date.now().toString().slice(-3)}`,
      flatNo: 'A-101',
      residentName: resident.name,
      category: compCategory,
      title: compTitle,
      description: compDesc || 'Submitted via Resident Portal',
      date: TODAY_ISO,
      assignedTo: 'Pending Assignment',
      status: 'Complaint Raised',
      priority: 'Medium'
    };
    setData(prev => ({
      ...prev,
      society: {
        ...prev.society,
        complaints: [newCmp, ...prev.society.complaints]
      }
    }));
    addAuditLog(`Resident raised ticket ${newCmp.id}: ${compTitle}`);
    showToast('Maintenance ticket submitted! Switch to Society Manager to assign & resolve.');
    setCompTitle('');
    setCompDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Resident Welcome Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[11px] font-semibold">
            Resident & Homebuyer Self-Service View (Data Scoped to Flat A-101 Only)
          </span>
          <h1 className="text-xl font-bold mt-2">Welcome, {resident.name}</h1>
          <p className="text-xs text-slate-300 mt-1">
            Lakefront Enclave CHS (Dombivli East) • <strong>Flat A-101 (2 BHK, 710 sq.ft)</strong> • Possession Status: <span className="text-emerald-400 font-semibold">Completed</span>
          </p>
        </div>
        <button
          onClick={onSwitchToManager}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0"
        >
          Switch to Society Manager View →
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">Apartment Purchase Ledger</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{formatINR(resident.paidAmount)}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">100% Paid • OC & Possession Handed Over</p>
          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
            <span>Receipt: {resident.receipts[0]?.id}</span>
            <span className="text-blue-600 font-semibold">Index-II & OC Verified</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500 uppercase">Dec 2026 Society Maintenance</p>
              <Badge variant={myBill?.status === 'Paid' ? 'success' : 'warning'}>{myBill?.status}</Badge>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {myBill ? formatINR(myBill.totalPayable - myBill.paidAmount) : '₹0'}
            </p>
            {myBill && (
              <p className="text-[11px] text-slate-500 mt-1">
                Base {formatINR(myBill.baseMaintenance)} + Parking {formatINR(myBill.parking)} + Prev Dues {formatINR(myBill.previousDues)}
              </p>
            )}
          </div>
          {myBill && myBill.status !== 'Paid' && (
            <button
              onClick={handlePayMyBill}
              className="mt-3 w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Simulate Online Payment ({formatINR(myBill.totalPayable)})
            </button>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">Active Helpdesk Tickets</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{myComplaints.length}</p>
          <p className="text-xs text-slate-500 mt-1">Direct facility & AMC support desk</p>
          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
            Latest: <strong>{myComplaints[0]?.status || 'No open tickets'}</strong>
          </div>
        </div>
      </div>

      {/* Announcements + Raise Ticket */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Society Circulars & Notices</h3>
          {data.society.announcements.map(a => (
            <div key={a.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="flex items-center justify-between">
                <Badge variant="primary">{a.tag}</Badge>
                <span className="text-[11px] text-slate-400">{formatDate(a.date)}</span>
              </div>
              <p className="text-xs font-bold text-slate-900 pt-1">{a.title}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{a.body}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Raise a Society Maintenance Complaint</h3>
          <form onSubmit={handleRaiseComplaint} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Issue Category</label>
                <select value={compCategory} onChange={e => setCompCategory(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                  <option value="Water leakage">Water leakage</option>
                  <option value="Lift issue">Lift issue</option>
                  <option value="Electrical issue">Electrical issue</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Parking">Parking</option>
                  <option value="Security">Security</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject</label>
                <input type="text" required placeholder="e.g. Basement light flickering" value={compTitle} onChange={e => setCompTitle(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Details</label>
              <textarea rows={2} placeholder="Describe location and urgency..." value={compDesc} onChange={e => setCompDesc(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold">
              Submit Support Ticket
            </button>
          </form>

          {/* Resident's Own Tickets */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <p className="text-xs font-bold text-slate-700">My Flat Tickets ({myComplaints.length})</p>
            {myComplaints.map(c => (
              <div key={c.id} className="p-2.5 rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{c.id}: {c.title}</p>
                  <p className="text-[11px] text-slate-500">{c.category} • Assigned: {c.assignedTo}</p>
                </div>
                <Badge variant={c.status === 'Resolved' ? 'success' : 'warning'}>{c.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 11: SOCIETY FORMATION & BUILDER-TO-SOCIETY HANDOVER (Journey G)
// ============================================================================

function SocietyHandoverModule({ data, setData, metrics, showToast, addAuditLog }) {
  const pct = Math.round((metrics.handoverDone / metrics.handoverTotal) * 100);

  const cycleStatus = (item) => {
    const order = ['Not Started', 'Documents Pending', 'In Progress', 'Ready for Review', 'Completed'];
    const nextIdx = (order.indexOf(item.status) + 1) % order.length;
    const nextStatus = order[nextIdx];

    setData(prev => ({
      ...prev,
      society: {
        ...prev.society,
        handoverChecklist: prev.society.handoverChecklist.map(h =>
          h.id === item.id
            ? {
                ...h,
                status: nextStatus,
                docName: nextStatus === 'Completed' && h.docName === 'Pending' ? 'Signed_Handover_Dossier_2026.pdf' : h.docName
              }
            : h
        )
      }
    }));
    addAuditLog(`Updated handover item ${item.id} to "${nextStatus}"`);
    showToast(`Handover milestone updated to "${nextStatus}"`);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Society Formation & Builder-to-Society Handover Workspace"
        subtitle={`${data.society.name} • Proposal Ref: ${data.society.registrationProposalNo}`}
      />

      {/* Progress & Provisional Committee */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Handover Readiness Score</h3>
              <p className="text-xs text-slate-500">Click any checklist status pill to advance verification stage</p>
            </div>
            <span className="text-2xl font-bold text-blue-600">{pct}%</span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-[11px] text-slate-500">
            Disclaimer: This workflow coordinates statutory documents, OC plans, lift warranties & member KYC between the developer and provisional committee. Legal registration remains subject to Deputy Registrar approval.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900">Provisional Managing Committee</h3>
          {data.society.provisionalCommittee.map((m, idx) => (
            <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900">{m.name} ({m.flat})</p>
                <p className="text-[11px] text-slate-500">{m.role}</p>
              </div>
              <span className="text-[11px] font-medium text-slate-600">{m.phone}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Handover Checklist Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Statutory, Infrastructure & Asset Handover Checklist</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Handover Deliverable</th>
                <th className="py-3 px-4 font-semibold">Owner</th>
                <th className="py-3 px-4 font-semibold">Target Date</th>
                <th className="py-3 px-4 font-semibold">Attached Record</th>
                <th className="py-3 px-4 font-semibold text-right">Stage (Click to Advance)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.society.handoverChecklist.map(h => (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4"><Badge variant="neutral">{h.category}</Badge></td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{h.item}</td>
                  <td className="py-3.5 px-4 text-slate-600">{h.owner}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">{formatDate(h.dueDate)}</td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-blue-700">{h.docName}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => cycleStatus(h)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                        h.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : h.status === 'Ready for Review'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {h.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 12A: SOCIETY MAINTENANCE BILLING & COLLECTIONS (Journey H)
// ============================================================================

function SocietyMaintenanceModule({ data, setData, metrics, showToast, addAuditLog }) {
  const handleRecordSocietyPayment = (bill) => {
    const due = bill.totalPayable - bill.paidAmount;
    if (due <= 0) return;

    setData(prev => ({
      ...prev,
      society: {
        ...prev.society,
        maintenanceBills: prev.society.maintenanceBills.map(b =>
          b.id === bill.id ? { ...b, paidAmount: b.totalPayable, status: 'Paid' } : b
        )
      }
    }));
    addAuditLog(`Collected society maintenance of ${formatINR(due)} from Flat ${bill.flatNo}`);
    showToast(`Maintenance payment of ${formatINR(due)} recorded for Flat ${bill.flatNo}!`);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Society Maintenance Billing & Receivables"
        subtitle={`${data.society.name} • Billing Cycle: December 2026`}
        actions={
          <button
            onClick={() => exportToCSV('Society_Maintenance_Receivables', data.society.maintenanceBills)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" /> Export Dues Register
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Occupied / Total Units" value={`${data.society.occupiedFlats} / ${data.society.totalFlats}`} subtitle="81.6% physical occupancy" icon={Building} accent="blue" />
        <KpiCard title="Sample Cycle Billed" value={formatINR(metrics.maintBilled)} subtitle="Maintenance + Parking + Sinking" icon={FileSpreadsheet} accent="slate" />
        <KpiCard title="Maintenance Collected" value={formatINR(metrics.maintCollected)} subtitle="Credited to CHS bank account" icon={CheckCircle2} accent="green" />
        <KpiCard title="Outstanding Member Dues" value={formatINR(metrics.maintOutstanding)} subtitle="Includes arrears & late fee" icon={AlertCircle} accent={metrics.maintOutstanding > 0 ? 'amber' : 'green'} />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Member-Wise Maintenance Bill Ledger (Dec 2026)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Flat & Member</th>
                <th className="py-3 px-4 font-semibold text-right">Base + Sinking</th>
                <th className="py-3 px-4 font-semibold text-right">Parking</th>
                <th className="py-3 px-4 font-semibold text-right">Prev Arrears</th>
                <th className="py-3 px-4 font-semibold text-right">Total Payable</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.society.maintenanceBills.map(b => {
                const balance = b.totalPayable - b.paidAmount;
                return (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">Flat {b.flatNo} — {b.residentName}</p>
                      <p className="text-[11px] text-slate-500">{b.id} • Due {formatDate(b.dueDate)}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right">{formatINR(b.baseMaintenance + b.sinkingFund)}</td>
                    <td className="py-3.5 px-4 text-right">{formatINR(b.parking)}</td>
                    <td className="py-3.5 px-4 text-right text-amber-700 font-medium">{formatINR(b.previousDues + b.lateFee)}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900">{formatINR(b.totalPayable)}</td>
                    <td className="py-3.5 px-4">
                      <Badge variant={b.status === 'Paid' ? 'success' : b.status === 'Overdue' ? 'danger' : 'warning'}>
                        {b.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {balance > 0 ? (
                        <button
                          onClick={() => handleRecordSocietyPayment(b)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Record Payment
                        </button>
                      ) : (
                        <span className="text-emerald-700 font-semibold">Receipt Issued</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 12B: RESIDENT COMPLAINTS HELPDESK (Journey I)
// ============================================================================

function ResidentComplaintsModule({ data, setData, showToast, addAuditLog }) {
  const updateComplaintStatus = (cmp, nextStatus) => {
    setData(prev => ({
      ...prev,
      society: {
        ...prev.society,
        complaints: prev.society.complaints.map(c =>
          c.id === cmp.id
            ? {
                ...c,
                status: nextStatus,
                assignedTo: c.assignedTo === 'Pending Assignment' ? 'Facility Supervisor (Assigned)' : c.assignedTo
              }
            : c
        )
      }
    }));
    addAuditLog(`Updated complaint ${cmp.id} status to ${nextStatus}`);
    showToast(`Ticket ${cmp.id} marked as "${nextStatus}". Visible in Resident Portal!`);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Society Helpdesk & Resident Complaint Resolution"
        subtitle="End-to-end ticket tracking synced directly with the Resident Self-Service Portal."
      />

      <div className="space-y-3">
        {data.society.complaints.map(c => (
          <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-blue-600">{c.id}</span>
                <Badge variant="neutral">{c.category}</Badge>
                <Badge variant={c.status === 'Resolved' ? 'success' : c.status === 'Complaint Raised' ? 'danger' : 'warning'}>
                  {c.status}
                </Badge>
                <span className="text-xs text-slate-500">Flat <strong>{c.flatNo}</strong> ({c.residentName}) • {formatDate(c.date)}</span>
              </div>
              <h4 className="text-sm font-bold text-slate-900">{c.title}</h4>
              <p className="text-xs text-slate-600">{c.description}</p>
              <p className="text-[11px] text-slate-500 pt-1">Assigned Technician: <strong>{c.assignedTo}</strong></p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {c.status !== 'In Progress' && c.status !== 'Resolved' && (
                <button
                  onClick={() => updateComplaintStatus(c, 'In Progress')}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  Assign & Start
                </button>
              )}
              {c.status !== 'Resolved' && (
                <button
                  onClick={() => updateComplaintStatus(c, 'Resolved')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  Mark Resolved
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 12C: FACILITY & AMC RENEWAL MANAGEMENT
// ============================================================================

function FacilityAmcModule({ data }) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Facility Equipment & Annual Maintenance Contracts (AMC)"
        subtitle="Tracks lift warranties, DG set servicing, fire hydrant pumps & upcoming AMC renewals."
      />
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Equipment / System</th>
                <th className="py-3 px-4 font-semibold">AMC Vendor & Support</th>
                <th className="py-3 px-4 font-semibold">Contract Expiry</th>
                <th className="py-3 px-4 font-semibold text-right">Annual Contract Value</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.society.amcContracts.map(a => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{a.equipment}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-800">{a.vendor}</p>
                    <p className="text-[11px] text-slate-500">{a.contact}</p>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-700">{formatDate(a.expiryDate)}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900">{formatINR(a.annualCost)}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={a.status.includes('Due') ? 'danger' : a.status.includes('Upcoming') ? 'warning' : 'success'}>
                      {a.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 13: INTEGRATED REPORTS & CSV EXPORTS CENTRE
// ============================================================================

function ReportsAnalyticsModule({ data, metrics, showToast }) {
  const reportCards = [
    {
      title: 'Partner Investment & Equity Statement',
      desc: 'Complete capital calls, actual received equity, partner loans & profit-sharing ratios.',
      count: `${data.partnerTransactions.length} Transactions`,
      onExport: () => {
        exportToCSV('Partner_Investment_Report', data.partnerTransactions);
        showToast('Exported Partner Investment Statement CSV');
      }
    },
    {
      title: 'Supplier Credit & Overdue Interest Ageing',
      desc: 'Open vendor bills, 30-day credit periods, overdue days & estimated simple interest.',
      count: `${metrics.filteredInvoices.length} Invoices`,
      onExport: () => {
        exportToCSV('Supplier_Credit_Ageing_Report', metrics.filteredInvoices);
        showToast('Exported Supplier Credit Ageing CSV');
      }
    },
    {
      title: 'Construction Expense Register',
      desc: 'Project-wise & category-wise BOQ spend distinguishing Paid vs Approved Unpaid bills.',
      count: `${data.expenses.length} Voucher Entries`,
      onExport: () => {
        exportToCSV('Construction_Expenses_Report', data.expenses);
        showToast('Exported Construction Expense Report CSV');
      }
    },
    {
      title: 'Cement Stock & GRN Movement Register',
      desc: 'Opening balance, verified GRNs, damaged bags & contractor-wise site issues.',
      count: `${data.cementInventory.movements.length} Movements`,
      onExport: () => {
        exportToCSV('Cement_Stock_Register', data.cementInventory.movements);
        showToast('Exported Cement Stock Register CSV');
      }
    },
    {
      title: 'Water Tanker Trip & Verification Log',
      desc: 'Vehicle numbers, capacities, verified gate slips & vendor billing summary.',
      count: `${data.waterTankers.length} Tanker Trips`,
      onExport: () => {
        exportToCSV('Water_Tanker_Register', data.waterTankers);
        showToast('Exported Water Tanker Register CSV');
      }
    },
    {
      title: 'Customer Collections & Outstanding Schedule',
      desc: 'Booked flats, agreement values, milestone receipts & overdue slab demands.',
      count: `${data.customers.length} Customer Accounts`,
      onExport: () => {
        exportToCSV('Customer_Collections_Report', data.customers.map(c => ({
          Customer: c.name,
          Unit: c.unitNo,
          AgreementValue: c.agreementValue,
          PaidAmount: c.paidAmount,
          OverdueAmount: c.overdueAmount,
          AgreementStatus: c.agreementStatus
        })));
        showToast('Exported Customer Collections Report CSV');
      }
    },
    {
      title: 'Society Maintenance Collection & Dues Report',
      desc: 'Flat-wise maintenance bills, parking, arrears & collection status for Lakefront Enclave.',
      count: `${data.society.maintenanceBills.length} Member Bills`,
      onExport: () => {
        exportToCSV('Society_Maintenance_Report', data.society.maintenanceBills);
        showToast('Exported Society Maintenance Report CSV');
      }
    },
    {
      title: 'Society Handover & Compliance Checklist',
      desc: 'Status of OC documents, lift warranties, fire NOC, MSEDCL meters & Form-A registration.',
      count: `${data.society.handoverChecklist.length} Checklist Items`,
      onExport: () => {
        exportToCSV('Society_Handover_Checklist', data.society.handoverChecklist);
        showToast('Exported Society Handover Checklist CSV');
      }
    }
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Integrated Reports & Export Center"
        subtitle="Generate instant CSV extracts synchronized with live demo state across finance, site operations, sales & society."
        actions={
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
          >
            <Printer className="w-3.5 h-3.5" /> Print Executive Summary
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportCards.map((r, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between space-y-4">
            <div>
              <Badge variant="primary">{r.count}</Badge>
              <h3 className="text-sm font-bold text-slate-900 mt-2.5">{r.title}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{r.desc}</p>
            </div>
            <button
              onClick={r.onExport}
              className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-blue-600 text-slate-800 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 14: AUDIT LOG, ARCHITECTURE & DEMO NOTES
// ============================================================================

function SettingsAuditModule({ data, onResetDemo }) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="System Audit Trail & Demonstration Notes"
        subtitle="Tracks every state-mutating action performed during this live walkthrough."
        actions={
          <button
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset All Demo Data
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Live Activity & Audit Log</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {data.auditLogs.map(log => (
              <div key={log.id} className="px-5 py-3.5 flex items-start justify-between gap-4 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{log.action}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Actor: {log.actor}</p>
                </div>
                <span className="text-[11px] text-slate-400 whitespace-nowrap">{log.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3 text-xs">
          <h3 className="text-sm font-bold text-slate-900">Demo Scope & Production Notes</h3>
          <p className="text-slate-600 leading-relaxed">
            <strong>BuildFlow ERP</strong> is an interactive concept demonstration presented by <strong>Parable Pixel Media</strong> for Indian real-estate developers.
          </p>
          <ul className="list-disc pl-4 space-y-1.5 text-slate-600">
            <li><strong>Fictional Data:</strong> All MMR projects (Greenview Residency, Urban Heights, Lakefront Enclave), RERA IDs, partner figures, and invoices are illustrative demo records.</li>
            <li><strong>Client-Side Persistence:</strong> Changes are saved in your browser's local storage so you can demonstrate multi-step workflows across roles seamlessly.</li>
            <li><strong>Production Readiness:</strong> In a live deployment, role permissions, GST/TDS statutory rules, bank payment APIs, and WhatsApp alerts are enforced server-side with PostgreSQL & role-based access control (RBAC).</li>
          </ul>
        </div>
      </div>
    </div>
  );
}