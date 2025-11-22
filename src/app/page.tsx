'use client';

import { useEffect, useState } from "react";
import { Transaction } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingState, Spinner } from "@/components/ui/spinner";
import { AlertTriangle, TrendingUp, DollarSign, Filter } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [displayedTransactions, setDisplayedTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [displayCount, setDisplayCount] = useState(200);
  const [filters, setFilters] = useState({
    risk: 'all', // 'all', 'high', 'normal'
    amountMin: '',
    amountMax: '',
    timeRange: 'all' // 'all', '24h', '7d', '30d'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    suspicious: 0,
    totalAmount: 0
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [allTransactions, filters]);

  useEffect(() => {
    setDisplayedTransactions(filteredTransactions.slice(0, displayCount));
  }, [filteredTransactions, displayCount]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/data/trx');
      const data = await res.json();

      if (data) {
        setAllTransactions(data);

        // Calculate stats
        const suspicious = data.filter((t: Transaction) => String(t["Is Laundering"]) === "1").length;
        const totalAmount = data.reduce((sum: number, t: Transaction) => sum + t["Amount Paid"], 0);

        setStats({
          total: data.length,
          suspicious,
          totalAmount
        });
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allTransactions];

    // Risk filter
    if (filters.risk === 'high') {
      filtered = filtered.filter(t => String(t["Is Laundering"]) === "1");
    } else if (filters.risk === 'normal') {
      filtered = filtered.filter(t => String(t["Is Laundering"]) === "0");
    }

    // Amount filter
    if (filters.amountMin) {
      const min = parseFloat(filters.amountMin);
      filtered = filtered.filter(t => t["Amount Paid"] >= min);
    }
    if (filters.amountMax) {
      const max = parseFloat(filters.amountMax);
      filtered = filtered.filter(t => t["Amount Paid"] <= max);
    }

    // Time range filter
    if (filters.timeRange !== 'all') {
      const now = new Date();
      const hours = filters.timeRange === '24h' ? 24 : filters.timeRange === '7d' ? 168 : 720;

      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.Timestamp);
        const hoursDiff = (now.getTime() - transactionDate.getTime()) / (1000 * 60 * 60);
        return hoursDiff <= hours;
      });
    }

    setFilteredTransactions(filtered);
    setDisplayCount(200); // Reset display count when filters change
  };

  const loadMore = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setDisplayCount(prev => prev + 50);
      setLoadingMore(false);
    }, 300);
  };

  const resetFilters = () => {
    setFilters({
      risk: 'all',
      amountMin: '',
      amountMax: '',
      timeRange: 'all'
    });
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
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <LoadingState message="Loading transactions..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Transactions
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total.toLocaleString()}</div>
            <p className="text-xs text-gray-500 mt-1">Monitored in system</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Suspicious Activity
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.suspicious.toLocaleString()}</div>
            <p className="text-xs text-gray-500 mt-1">
              {stats.total > 0 ? ((stats.suspicious / stats.total) * 100).toFixed(1) : 0}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Volume
            </CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalAmount, "USD")}</div>
            <p className="text-xs text-gray-500 mt-1">Combined transaction value</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transaction Filters</CardTitle>
              <CardDescription>
                Showing {displayedTransactions.length} of {filteredTransactions.length} transactions
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              {showFilters ? 'Hide' : 'Show'} Filters
            </Button>
          </div>
        </CardHeader>
        {showFilters && (
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Risk Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Risk Level</label>
                <select
                  value={filters.risk}
                  onChange={(e) => setFilters({ ...filters, risk: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Transactions</option>
                  <option value="high">High Risk Only</option>
                  <option value="normal">Normal Only</option>
                </select>
              </div>

              {/* Amount Min Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Min Amount</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={filters.amountMin}
                  onChange={(e) => setFilters({ ...filters, amountMin: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Amount Max Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Max Amount</label>
                <input
                  type="number"
                  placeholder="999999.99"
                  value={filters.amountMax}
                  onChange={(e) => setFilters({ ...filters, amountMax: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Time Range Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Time Range</label>
                <select
                  value={filters.timeRange}
                  onChange={(e) => setFilters({ ...filters, timeRange: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Time</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset Filters
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Transactions</CardTitle>
          <CardDescription>Click on any transaction to view detailed analysis and AI predictions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">Timestamp</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">From</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">To</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">Amount</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-600">Risk</th>
                </tr>
              </thead>
              <tbody>
                {displayedTransactions.map((transaction) => (
                  <tr
                    key={transaction.ID}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <Link href={`/trx/${transaction.ID}`} className="text-blue-600 hover:text-blue-800 font-mono font-semibold">
                        #{transaction.ID}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {formatTimestamp(transaction.Timestamp)}
                    </td>
                    <td className="py-3 px-4">
                      <Link
                        href={`/entity/${transaction.Account}`}
                        className="text-sm font-mono text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {transaction.Account}
                      </Link>
                      <div className="text-xs text-gray-500">Bank {transaction["From Bank"]}</div>
                    </td>
                    <td className="py-3 px-4">
                      <Link
                        href={`/entity/${transaction["Account.1"]}`}
                        className="text-sm font-mono text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {transaction["Account.1"]}
                      </Link>
                      <div className="text-xs text-gray-500">Bank {transaction["To Bank"]}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">
                        {formatCurrency(transaction["Amount Paid"], transaction["Payment Currency"])}
                      </div>
                      <div className="text-xs text-gray-500">{transaction["Payment Format"]}</div>
                    </td>
                    <td className="py-3 px-4">
                      {transaction["From Bank"] === transaction["To Bank"] ? (
                        <Badge variant="secondary">Internal</Badge>
                      ) : (
                        <Badge variant="outline">Cross-Bank</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {String(transaction["Is Laundering"]) === "1" ? (
                        <Badge variant="destructive">High Risk</Badge>
                      ) : (
                        <Badge variant="success">Normal</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {displayedTransactions.length === 0 && !loading && (
            <div className="text-center py-12">
              <p className="text-gray-500">No transactions found</p>
            </div>
          )}

          {/* Load More Button */}
          {displayedTransactions.length < filteredTransactions.length && (
            <div className="mt-6 flex justify-center">
              <Button
                onClick={loadMore}
                disabled={loadingMore}
                variant="outline"
                className="w-full md:w-auto"
              >
                {loadingMore ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Loading...
                  </>
                ) : (
                  `Load More (${filteredTransactions.length - displayedTransactions.length} remaining)`
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}