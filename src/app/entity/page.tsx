'use client';

import { useEffect, useState } from "react";
import { Entity } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/ui/spinner";
import { Building2, Users, Landmark } from "lucide-react";
import Link from "next/link";

export default function EntityListPage() {
    const [entities, setEntities] = useState<Entity[]>([]);
    const [loading, setLoading] = useState(true);
    const [groupedEntities, setGroupedEntities] = useState<Map<string, Entity[]>>(new Map());

    useEffect(() => {
        fetchEntities();
    }, []);

    const fetchEntities = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/data/entity');
            const data = await res.json();

            if (data) {
                setEntities(data);

                // Group by Entity ID
                const grouped = new Map<string, Entity[]>();
                data.forEach((entity: Entity) => {
                    const entityId = entity["Entity ID"];
                    if (!grouped.has(entityId)) {
                        grouped.set(entityId, []);
                    }
                    grouped.get(entityId)?.push(entity);
                });

                setGroupedEntities(grouped);
            }
        } catch (error) {
            console.error('Error fetching entities:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <LoadingState message="Loading entities..." />;
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Entity Directory</h1>
                <p className="text-gray-500 mt-1">Browse all entities and their associated bank accounts</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">
                            Total Entities
                        </CardTitle>
                        <Building2 className="h-4 w-4 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{groupedEntities.size}</div>
                        <p className="text-xs text-gray-500 mt-1">Unique entities</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">
                            Total Accounts
                        </CardTitle>
                        <Landmark className="h-4 w-4 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{entities.length}</div>
                        <p className="text-xs text-gray-500 mt-1">Bank accounts registered</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">
                            Avg Accounts per Entity
                        </CardTitle>
                        <Users className="h-4 w-4 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {(entities.length / groupedEntities.size).toFixed(1)}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Accounts on average</p>
                    </CardContent>
                </Card>
            </div>

            {/* Entity List */}
            <Card>
                <CardHeader>
                    <CardTitle>All Entities</CardTitle>
                    <CardDescription>Click on any entity to view detailed information and bank accounts</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.from(groupedEntities.entries()).map(([entityId, accounts]) => {
                            const firstAccount = accounts[0];
                            return (
                                <Link
                                    key={entityId}
                                    href={`/entity/${entityId}`}
                                    className="block"
                                >
                                    <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer bg-white">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center space-x-2">
                                                <div className="bg-blue-100 rounded-lg p-2">
                                                    <Building2 className="h-5 w-5 text-blue-600" />
                                                </div>
                                                <Badge variant="secondary" className="text-xs">
                                                    {accounts.length} Account{accounts.length > 1 ? 's' : ''}
                                                </Badge>
                                            </div>
                                        </div>

                                        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-1">
                                            {firstAccount["Entity Name"]}
                                        </h3>

                                        <div className="space-y-1 text-sm">
                                            <div className="flex items-center text-gray-500">
                                                <span className="text-xs">Entity ID:</span>
                                                <span className="ml-2 font-mono text-xs text-gray-700">
                                                    {entityId}
                                                </span>
                                            </div>

                                            <div className="pt-2 border-t border-gray-100">
                                                <p className="text-xs text-gray-500 mb-1">Bank Accounts:</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {accounts.slice(0, 3).map((acc, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="text-xs font-mono bg-gray-100 px-2 py-1 rounded"
                                                        >
                                                            {acc["Account Number"]}
                                                        </span>
                                                    ))}
                                                    {accounts.length > 3 && (
                                                        <span className="text-xs text-gray-500 px-2 py-1">
                                                            +{accounts.length - 3} more
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    {groupedEntities.size === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No entities found</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
