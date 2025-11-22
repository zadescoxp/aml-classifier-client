'use client'

import { use, useEffect, useState } from "react";
import { Entity, Transaction } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/spinner";
import {
    ArrowLeft,
    Building2,
    Landmark,
    CreditCard,
    TrendingUp,
    Users,
    AlertTriangle
} from "lucide-react";
import Link from "next/link";

export default function EntityPage({ params }: { params: Promise<{ ID: string }> }) {
    const { ID } = use(params); // This is the Entity ID
    const [accounts, setAccounts] = useState<Entity[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalTransactions: 0,
        totalSent: 0,
        totalReceived: 0,
        suspiciousCount: 0
    });

    useEffect(() => {
        fetchEntityData();
    }, [ID]);

    const fetchEntityData = async () => {
        try {
            setLoading(true);

            // Fetch all bank accounts for this entity ID
            const entityRes = await fetch(`/api/data/entity?entityId=${ID}`);
            const entityData = await entityRes.json();

            console.log('Entity accounts response:', entityData);

            // Check if we got valid data
            if (!entityData || entityData.error || entityData.length === 0) {
                console.error('No accounts found or error:', entityData?.error);
                setAccounts([]);
                setLoading(false);
                return;
            }

            setAccounts(entityData);

            // Get all account numbers for this entity
            const accountNumbers = entityData.map((acc: Entity) => acc["Account Number"]);

            // Fetch all transactions involving any of these accounts
            const allTrxRes = await fetch('/api/data/trx');
            const allTrx = await allTrxRes.json();

            const relevantTrx = allTrx.filter((t: Transaction) =>
                accountNumbers.includes(t.Account) || accountNumbers.includes(t["Account.1"])
            );
            setTransactions(relevantTrx);

            // Calculate statistics
            const sent = relevantTrx
                .filter((t: Transaction) => accountNumbers.includes(t.Account))
                .reduce((sum: number, t: Transaction) => sum + t["Amount Paid"], 0);

            const received = relevantTrx
                .filter((t: Transaction) => accountNumbers.includes(t["Account.1"]))
                .reduce((sum: number, t: Transaction) => sum + t["Amount Received"], 0);

            const suspicious = relevantTrx
                .filter((t: Transaction) => String(t["Is Laundering"]) === "1")
                .length;

            setStats({
                totalTransactions: relevantTrx.length,
                totalSent: sent,
                totalReceived: received,
                suspiciousCount: suspicious
            });

        } catch (error) {
            console.error('Error fetching entity data:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(amount);
    };

    const formatTimestamp = (timestamp: string) => {
        return new Date(timestamp).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return <LoadingState message="Loading entity information..." />;
    }

    if (!accounts || accounts.length === 0) {
        return (
            <div className="space-y-6">
                <div className="flex items-center space-x-4">
                    <Link href="/entity">
                        <Button variant="outline" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Entity: {ID}</h1>
                    </div>
                </div>

                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center py-8">
                            <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Entity Not Found</h3>
                            <p className="text-gray-500 mb-6">
                                No entity found with ID: <span className="font-mono">{ID}</span>
                            </p>
                            <Link href="/entity">
                                <Button variant="outline">
                                    View All Entities
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const firstAccount = accounts[0];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Link href="/entity">
                        <Button variant="outline" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{firstAccount["Entity Name"]}</h1>
                        <p className="text-gray-500 mt-1">Entity ID: {firstAccount["Entity ID"]}</p>
                    </div>
                </div>
                {stats.suspiciousCount > 0 && (
                    <Badge variant="destructive" className="text-base px-4 py-2">
                        <AlertTriangle className="mr-2 h-4 w-4" />
                        {stats.suspiciousCount} Suspicious Transaction{stats.suspiciousCount > 1 ? 's' : ''}
                    </Badge>
                )}
            </div>

            {/* Activity Summary */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <TrendingUp className="mr-2 h-5 w-5 text-gray-600" />
                        Activity Summary
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                            <p className="text-sm text-blue-700 font-medium">Total Sent</p>
                            <p className="text-2xl font-bold text-blue-900 mt-1">
                                {formatCurrency(stats.totalSent)}
                            </p>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                            <p className="text-sm text-green-700 font-medium">Total Received</p>
                            <p className="text-2xl font-bold text-green-900 mt-1">
                                {formatCurrency(stats.totalReceived)}
                            </p>
                        </div>
                        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                            <p className="text-sm text-purple-700 font-medium">Total Transactions</p>
                            <p className="text-2xl font-bold text-purple-900 mt-1">
                                {stats.totalTransactions}
                            </p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <p className="text-sm text-gray-700 font-medium">Bank Accounts</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">
                                {accounts.length}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Bank Accounts */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center">
                                <Users className="mr-2 h-5 w-5 text-gray-600" />
                                Bank Accounts
                            </CardTitle>
                            <CardDescription>
                                All accounts associated with {firstAccount["Entity Name"]}
                            </CardDescription>
                        </div>
                        <Badge variant="secondary">
                            {accounts.length} Account{accounts.length > 1 ? 's' : ''}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {accounts.map((account) => (
                            <div
                                key={account.ID}
                                className="p-4 rounded-lg border-2 border-gray-200 bg-white hover:border-blue-300 transition-all"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <CreditCard className="h-5 w-5 text-gray-600" />
                                    <Badge variant="outline" className="text-xs">#{account.ID}</Badge>
                                </div>
                                <div className="font-mono font-semibold text-blue-600 mb-2 break-all">
                                    {account["Account Number"]}
                                </div>
                                <p className="text-sm text-gray-600 mb-1">{account["Bank Name"]}</p>
                                <p className="text-xs text-gray-500">Bank ID: {account["Bank ID"]}</p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>            {/* Transaction History */}
            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>
                        All transactions across {accounts.length} account{accounts.length !== 1 ? 's' : ''} for {accounts[0]["Entity Name"]}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">ID</th>
                                    <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">Date</th>
                                    <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">Type</th>
                                    <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">Counterparty</th>
                                    <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">Amount</th>
                                    <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((transaction) => {
                                    const isSender = transaction.Account === ID;
                                    const counterparty = isSender ? transaction["Account.1"] : transaction.Account;
                                    const amount = isSender ? transaction["Amount Paid"] : transaction["Amount Received"];

                                    return (
                                        <tr
                                            key={transaction.ID}
                                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                                        >
                                            <td className="py-3 px-4">
                                                <Link
                                                    href={`/trx/${transaction.ID}`}
                                                    className="text-blue-600 hover:text-blue-800 font-mono font-semibold"
                                                >
                                                    #{transaction.ID}
                                                </Link>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-600">
                                                {formatTimestamp(transaction.Timestamp)}
                                            </td>
                                            <td className="py-3 px-4">
                                                {isSender ? (
                                                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                                                        Sent
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                                        Received
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="py-3 px-4">
                                                <Link
                                                    href={`/entity/${counterparty}`}
                                                    className="text-sm font-mono text-blue-600 hover:text-blue-800 hover:underline"
                                                >
                                                    {counterparty}
                                                </Link>
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className={`font-semibold ${isSender ? 'text-red-600' : 'text-green-600'}`}>
                                                    {isSender ? '- ' : '+ '}
                                                    {formatCurrency(amount)}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4">
                                                {transaction["Is Laundering"] === "1" ? (
                                                    <Badge variant="destructive">Suspicious</Badge>
                                                ) : (
                                                    <Badge variant="success">Normal</Badge>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {transactions.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No transactions found</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}   