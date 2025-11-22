import { NextResponse, NextRequest } from "next/server";
import supabase from "../../../../../config";

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    if (id) {
        // Get specific transaction by ID
        const res = await supabase
            .from('Transactions')
            .select('*')
            .eq('ID', id)
            .single();
        return NextResponse.json(res.data);
    }

    // Get all transactions (no limit to fetch everything)
    const res = await supabase
        .from('Transactions')
        .select('*')
        .order('Timestamp', { ascending: false });
    return NextResponse.json(res.data);
}