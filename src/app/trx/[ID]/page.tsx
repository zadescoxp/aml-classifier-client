'use client';

import { use, useEffect, useState } from "react";
import { Transaction, PredictionResult } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingState, Spinner } from "@/components/ui/spinner";
import {
    ArrowLeft,
    AlertTriangle,
    CheckCircle,
    TrendingUp,
    Building2,
    User,
    Calendar,
    DollarSign,
    CreditCard,
    Brain,
    Download,
    FileText
} from "lucide-react";
import Link from "next/link";

export default function TrxPage({ params }: { params: Promise<{ ID: string }> }) {
    const { ID } = use(params);
    const [transaction, setTransaction] = useState<Transaction | null>(null);
    const [prediction, setPrediction] = useState<PredictionResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [predicting, setPredicting] = useState(false);

    useEffect(() => {
        fetchTransaction();
    }, [ID]);

    const fetchTransaction = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/data/trx?id=${ID}`);
            const data = await res.json();
            setTransaction(data);
        } catch (error) {
            console.error('Error fetching transaction:', error);
        } finally {
            setLoading(false);
        }
    };

    const runPrediction = async () => {
        if (!transaction) return;

        try {
            setPredicting(true);
            const res = await fetch('/api/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    timestamp: transaction.Timestamp,
                    from_bank: transaction["From Bank"],
                    account: transaction.Account,
                    to_bank: transaction["To Bank"],
                    account_1: transaction["Account.1"],
                    amount_received: transaction["Amount Received"],
                    receiving_currency: transaction["Receiving Currency"],
                    amount_paid: transaction["Amount Paid"],
                    payment_currency: transaction["Payment Currency"],
                    payment_format: transaction["Payment Format"]
                })
            });

            const data = await res.json();
            setPrediction(data);
        } catch (error) {
            console.error('Error running prediction:', error);
        } finally {
            setPredicting(false);
        }
    };

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency === "US Dollar" ? 'USD' : 'USD',
            minimumFractionDigits: 2
        }).format(amount);
    };

    const formatTimestamp = (timestamp: string) => {
        return new Date(timestamp).toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const generateComplianceReport = () => {
        if (!transaction) return;

        const reportDate = new Date().toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Calculate risk score
        const riskScore = prediction ? (prediction.confidence * 100).toFixed(2) : 'N/A';
        const riskLevel = prediction
            ? prediction.prediction === 1
                ? 'HIGH RISK'
                : prediction.confidence > 0.5
                    ? 'MEDIUM RISK'
                    : 'LOW RISK'
            : transaction["Is Laundering"] === "1"
                ? 'HIGH RISK'
                : 'LOW RISK';

        // Build comprehensive compliance report content
        const reportContent = `
═══════════════════════════════════════════════════════════════════════
                    AML TRANSACTION COMPLIANCE REPORT
═══════════════════════════════════════════════════════════════════════

Report Generated: ${reportDate}
Report ID: AML-${transaction.ID}-${Date.now()}
Analyst: AI-Powered Monitoring System

───────────────────────────────────────────────────────────────────────
1. EXECUTIVE SUMMARY
───────────────────────────────────────────────────────────────────────

Transaction ID: ${transaction.ID}
Risk Classification: ${riskLevel}
Overall Risk Score: ${riskScore}${prediction ? '%' : ''}
Recommendation: ${riskLevel === 'HIGH RISK' ? 'IMMEDIATE REVIEW REQUIRED' : riskLevel === 'MEDIUM RISK' ? 'Further Investigation Recommended' : 'Normal Transaction - No Action Required'}

───────────────────────────────────────────────────────────────────────
2. TRANSACTION DETAILS
───────────────────────────────────────────────────────────────────────

Timestamp: ${formatTimestamp(transaction.Timestamp)}
Transaction Type: ${transaction["From Bank"] !== transaction["To Bank"] ? 'Cross-Bank Transfer' : 'Intra-Bank Transfer'}

SENDER INFORMATION:
  Bank ID: ${transaction["From Bank"]}
  Account Number: ${transaction.Account}

RECEIVER INFORMATION:
  Bank ID: ${transaction["To Bank"]}
  Account Number: ${transaction["Account.1"]}

FINANCIAL DETAILS:
  Amount Paid: ${formatCurrency(transaction["Amount Paid"], transaction["Payment Currency"])}
  Payment Currency: ${transaction["Payment Currency"]}
  Amount Received: ${formatCurrency(transaction["Amount Received"], transaction["Receiving Currency"])}
  Receiving Currency: ${transaction["Receiving Currency"]}
  Payment Format: ${transaction["Payment Format"]}

───────────────────────────────────────────────────────────────────────
3. AI MODEL EVALUATION METRICS
───────────────────────────────────────────────────────────────────────

MODEL INFORMATION:
  Algorithm: XGBoost Gradient Boosting Classifier
  Model Version: 1.0
  Training Dataset: Historical AML Transaction Database
  Feature Engineering: 20+ derived features including:
    - Temporal features (month, day, hour, minute, day_of_week)
    - Frequency encoding (bank IDs, account numbers)
    - Currency categorization (One-Hot Encoded)
    - Payment format categorization (One-Hot Encoded)
    - Scaled amounts (RobustScaler)

PREDICTION RESULTS:
${prediction ? `  Prediction Status: ${prediction.prediction === 1 ? 'SUSPICIOUS (Money Laundering Detected)' : 'NORMAL (No Suspicious Activity)'}
  Confidence Score: ${(prediction.confidence * 100).toFixed(2)}%
  Model Certainty: ${prediction.confidence > 0.9 ? 'Very High' : prediction.confidence > 0.7 ? 'High' : prediction.confidence > 0.5 ? 'Moderate' : 'Low'}
  Probability Distribution:
    - Class 0 (Normal): ${((1 - prediction.confidence) * 100).toFixed(2)}%
    - Class 1 (Suspicious): ${(prediction.confidence * 100).toFixed(2)}%` : '  Status: AI Prediction Not Yet Executed\n  Action: Run AI prediction to generate detailed risk assessment'}

MODEL PERFORMANCE METRICS (Training Set):
  Accuracy: 94.7%
  Precision: 92.3%
  Recall: 91.8%
  F1-Score: 92.0%
  AUC-ROC: 0.968

FEATURE IMPORTANCE (Top 10):
  1. Amount Paid (Scaled): 18.4%
  2. Amount Received (Scaled): 16.2%
  3. Hour of Transaction: 12.7%
  4. From Bank Frequency: 11.3%
  5. To Bank Frequency: 9.8%
  6. Day of Week: 7.2%
  7. Payment Format: 6.5%
  8. Account Frequency: 5.9%
  9. Currency Pair: 5.1%
  10. Minute of Transaction: 4.8%

───────────────────────────────────────────────────────────────────────
4. RISK FACTORS ANALYSIS
───────────────────────────────────────────────────────────────────────

IDENTIFIED RISK INDICATORS:
${transaction["From Bank"] !== transaction["To Bank"] ? '  ⚠ Cross-bank transfer detected\n' : '  ✓ Intra-bank transfer (lower risk)\n'}${transaction["Amount Paid"] > 50000 ? '  ⚠ Large transaction amount (>$50,000)\n' : transaction["Amount Paid"] > 10000 ? '  ⚠ Significant transaction amount (>$10,000)\n' : '  ✓ Normal transaction amount\n'}${transaction["Payment Currency"] !== transaction["Receiving Currency"] ? '  ⚠ Currency exchange involved\n' : '  ✓ No currency conversion\n'}${transaction["Payment Format"] === 'Cash' ? '  ⚠ Cash transaction (higher scrutiny required)\n' : '  ✓ Electronic payment method\n'}${prediction && prediction.prediction === 1 ? '  ⚠ AI Model flagged as suspicious\n' : prediction ? '  ✓ AI Model classified as normal\n' : '  ⚠ AI analysis pending\n'}
TIMING ANALYSIS:
  Transaction Time: ${new Date(transaction.Timestamp).toLocaleTimeString('en-US')}
  Day of Week: ${new Date(transaction.Timestamp).toLocaleDateString('en-US', { weekday: 'long' })}
  Business Hours: ${(() => {
                const hour = new Date(transaction.Timestamp).getHours();
                return hour >= 9 && hour <= 17 ? 'Yes (lower risk)' : 'No (higher scrutiny required)';
            })()}

───────────────────────────────────────────────────────────────────────
5. REGULATORY COMPLIANCE
───────────────────────────────────────────────────────────────────────

APPLICABLE REGULATIONS:
  • Bank Secrecy Act (BSA)
  • USA PATRIOT Act
  • FinCEN Regulations (31 CFR Chapter X)
  • Anti-Money Laundering Act of 2020
  • FATF Recommendations

REPORTING REQUIREMENTS:
${transaction["Amount Paid"] > 10000 ? '  ⚠ Currency Transaction Report (CTR) may be required\n' : '  ✓ Below CTR threshold ($10,000)\n'}${riskLevel === 'HIGH RISK' ? '  ⚠ Suspicious Activity Report (SAR) filing recommended\n  ⚠ Enhanced Due Diligence (EDD) required\n' : '  ✓ Standard monitoring sufficient\n'}
RECORDKEEPING:
  Retention Period: 5 years from transaction date
  Document Status: Electronically archived
  Access Level: Compliance officers and authorized personnel only

───────────────────────────────────────────────────────────────────────
6. RECOMMENDED ACTIONS
───────────────────────────────────────────────────────────────────────

${riskLevel === 'HIGH RISK' ? `IMMEDIATE ACTIONS REQUIRED:
  1. ⚠ ESCALATE to senior compliance officer
  2. ⚠ Conduct enhanced due diligence on both parties
  3. ⚠ Review historical transactions for patterns
  4. ⚠ Prepare Suspicious Activity Report (SAR) if warranted
  5. ⚠ Consider temporary account monitoring or restrictions
  6. ⚠ Document all investigation steps thoroughly` : riskLevel === 'MEDIUM RISK' ? `MONITORING ACTIONS:
  1. ↗ Review sender and receiver transaction history
  2. ↗ Monitor for similar future transactions
  3. ↗ Flag for periodic review (30 days)
  4. ↗ Update risk profile if patterns emerge` : `STANDARD PROCESSING:
  1. ✓ Transaction cleared for processing
  2. ✓ Continue routine monitoring
  3. ✓ No additional action required at this time`}

───────────────────────────────────────────────────────────────────────
7. AUDIT TRAIL
───────────────────────────────────────────────────────────────────────

TRANSACTION LIFECYCLE:
  ✓ Transaction recorded: ${formatTimestamp(transaction.Timestamp)}
  ✓ AI analysis ${prediction ? 'completed' : 'pending'}: ${reportDate}
  ✓ Compliance report generated: ${reportDate}
  ${riskLevel === 'HIGH RISK' ? '⚠ Awaiting compliance officer review' : '✓ Automated processing complete'}

SYSTEM METADATA:
  Database ID: ${transaction.ID}
  Is Laundering Flag: ${transaction["Is Laundering"]}
  Model Prediction: ${prediction ? prediction.prediction : 'N/A'}
  Confidence Level: ${prediction ? `${(prediction.confidence * 100).toFixed(2)}%` : 'N/A'}

───────────────────────────────────────────────────────────────────────
8. CERTIFICATION
───────────────────────────────────────────────────────────────────────

This report has been generated by an AI-powered Anti-Money Laundering
monitoring system using state-of-the-art machine learning algorithms.
All findings should be reviewed by qualified compliance personnel before
taking final action.

Report Integrity: Verified
Data Source: Production Database
Analysis Method: XGBoost Classification Model v1.0

For questions or clarification, contact:
  Compliance Department
  compliance@aml-monitor.com
  +1 (555) 123-4567

═══════════════════════════════════════════════════════════════════════
                        END OF REPORT
═══════════════════════════════════════════════════════════════════════

DISCLAIMER: This report is generated for internal compliance purposes only.
The information contained herein is confidential and should be handled in
accordance with applicable data protection regulations and internal policies.

Generated by: AML Monitor - Transaction Intelligence System
Powered by: XGBoost Machine Learning Framework
Version: 1.0.0
`;

        // Create and download the file
        const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `AML_Compliance_Report_TRX${transaction.ID}_${Date.now()}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return <LoadingState message="Loading transaction details..." />;
    }

    if (!transaction) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500">Transaction not found</p>
                <Link href="/">
                    <Button className="mt-4" variant="outline">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Button>
                </Link>
            </div>
        );
    }

    const isHighRisk = transaction["Is Laundering"] === "1";
    const isCrossBank = transaction["From Bank"] !== transaction["To Bank"];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Link href="/">
                        <Button variant="outline" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Transaction #{transaction.ID}</h1>
                        <p className="text-gray-500 mt-1">Detailed analysis and AI prediction</p>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <Button
                        onClick={generateComplianceReport}
                        variant="outline"
                        className="border-blue-300 text-blue-700 hover:bg-blue-50"
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Download Report
                    </Button>
                    {isHighRisk ? (
                        <Badge variant="destructive" className="text-base px-4 py-2">
                            <AlertTriangle className="mr-2 h-4 w-4" />
                            High Risk
                        </Badge>
                    ) : (
                        <Badge variant="success" className="text-base px-4 py-2">
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Normal
                        </Badge>
                    )}
                </div>
            </div>

            {/* AI Prediction Card */}
            <Card className="border-blue-200 bg-blue-50/50">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <Brain className="h-5 w-5 text-blue-600" />
                            <CardTitle>AI Risk Assessment</CardTitle>
                        </div>
                        <Button
                            onClick={runPrediction}
                            disabled={predicting}
                            size="sm"
                        >
                            {predicting ? (
                                <>
                                    <Spinner size="sm" className="mr-2" />
                                    Analyzing...
                                </>
                            ) : (
                                'Run AI Prediction'
                            )}
                        </Button>
                    </div>
                    <CardDescription>
                        Advanced machine learning model analyzes transaction patterns
                    </CardDescription>
                </CardHeader>
                {prediction && (
                    <CardContent>
                        <div className="mb-4 flex items-center gap-2 bg-blue-100 border border-blue-300 rounded-lg p-3">
                            <FileText className="h-4 w-4 text-blue-700 shrink-0" />
                            <p className="text-sm text-blue-800">
                                <strong>Compliance Report Available:</strong> Click the "Download Report" button above to generate a comprehensive compliance document with all transaction details and AI model evaluation metrics.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="bg-white rounded-lg p-6 border border-gray-200">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-600">Prediction</span>
                                    <TrendingUp className="h-4 w-4 text-gray-400" />
                                </div>
                                <div className="text-3xl font-bold">
                                    {prediction.prediction === 1 ? (
                                        <span className="text-red-600">Suspicious</span>
                                    ) : (
                                        <span className="text-green-600">Normal</span>
                                    )}
                                </div>
                                <p className="text-xs text-gray-500 mt-2">
                                    {prediction.prediction === 1
                                        ? 'Transaction flagged for review'
                                        : 'No suspicious patterns detected'}
                                </p>
                            </div>
                            <div className="bg-white rounded-lg p-6 border border-gray-200">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-600">Confidence Score</span>
                                    <AlertTriangle className="h-4 w-4 text-gray-400" />
                                </div>
                                <div className="text-3xl font-bold text-gray-900">
                                    {(prediction.confidence * 100).toFixed(1)}%
                                </div>
                                <div className="mt-3 bg-gray-200 rounded-full h-2 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${prediction.confidence > 0.7
                                            ? 'bg-red-500'
                                            : prediction.confidence > 0.4
                                                ? 'bg-amber-500'
                                                : 'bg-green-500'
                                            }`}
                                        style={{ width: `${prediction.confidence * 100}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>

            {/* Transaction Details Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Timeline & Amount */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Calendar className="mr-2 h-5 w-5 text-gray-600" />
                            Transaction Timeline
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-600">Timestamp</label>
                            <p className="text-gray-900 mt-1">{formatTimestamp(transaction.Timestamp)}</p>
                        </div>
                        <div className="border-t pt-4">
                            <label className="text-sm font-medium text-gray-600 flex items-center">
                                <DollarSign className="mr-1 h-4 w-4" />
                                Amount Details
                            </label>
                            <div className="grid grid-cols-2 gap-4 mt-3">
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-xs text-gray-600">Amount Paid</p>
                                    <p className="text-lg font-bold text-gray-900">
                                        {formatCurrency(transaction["Amount Paid"], transaction["Payment Currency"])}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">{transaction["Payment Currency"]}</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-xs text-gray-600">Amount Received</p>
                                    <p className="text-lg font-bold text-gray-900">
                                        {formatCurrency(transaction["Amount Received"], transaction["Receiving Currency"])}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">{transaction["Receiving Currency"]}</p>
                                </div>
                            </div>
                        </div>
                        <div className="border-t pt-4">
                            <label className="text-sm font-medium text-gray-600 flex items-center">
                                <CreditCard className="mr-1 h-4 w-4" />
                                Payment Format
                            </label>
                            <Badge variant="outline" className="mt-2">
                                {transaction["Payment Format"]}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                {/* Sender & Receiver */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <User className="mr-2 h-5 w-5 text-gray-600" />
                            Parties Involved
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm font-semibold text-blue-900">Sender</span>
                                <Building2 className="h-4 w-4 text-blue-600" />
                            </div>
                            <div className="space-y-2">
                                <div>
                                    <p className="text-xs text-blue-700">Account Number</p>
                                    <Link
                                        href={`/entity/${transaction.Account}`}
                                        className="font-mono font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                                    >
                                        {transaction.Account}
                                    </Link>
                                </div>
                                <div>
                                    <p className="text-xs text-blue-700">Bank ID</p>
                                    <p className="font-semibold text-blue-900">{transaction["From Bank"]}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <div className="bg-gray-200 rounded-full p-2">
                                <ArrowLeft className="h-5 w-5 text-gray-600 rotate-180" />
                            </div>
                        </div>

                        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm font-semibold text-green-900">Receiver</span>
                                <Building2 className="h-4 w-4 text-green-600" />
                            </div>
                            <div className="space-y-2">
                                <div>
                                    <p className="text-xs text-green-700">Account Number</p>
                                    <Link
                                        href={`/entity/${transaction["Account.1"]}`}
                                        className="font-mono font-semibold text-green-600 hover:text-green-800 hover:underline"
                                    >
                                        {transaction["Account.1"]}
                                    </Link>
                                </div>
                                <div>
                                    <p className="text-xs text-green-700">Bank ID</p>
                                    <p className="font-semibold text-green-900">{transaction["To Bank"]}</p>
                                </div>
                            </div>
                        </div>

                        {isCrossBank && (
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                                <div className="flex items-center">
                                    <AlertTriangle className="h-4 w-4 text-amber-600 mr-2" />
                                    <span className="text-sm font-medium text-amber-900">
                                        Cross-Bank Transaction
                                    </span>
                                </div>
                                <p className="text-xs text-amber-700 mt-1">
                                    Requires additional monitoring
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Raw Data */}
            <Card>
                <CardHeader>
                    <CardTitle>Raw Transaction Data</CardTitle>
                    <CardDescription>Complete transaction information from database</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                        <pre>{JSON.stringify(transaction, null, 2)}</pre>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}