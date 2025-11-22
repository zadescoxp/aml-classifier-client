import { NextResponse, NextRequest } from "next/server";
import supabase from "../../../../../config";

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const entityId = searchParams.get('entityId');

    if (entityId) {
        // Get all bank accounts for an entity by Entity ID
        const { data, error } = await supabase
            .from('Entity')
            .select('*')
            .eq('Entity ID', entityId);

        if (error) {
            console.error('Supabase error:', error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    }

    // Get all entities (no limit)
    const { data, error } = await supabase
        .from('Entity')
        .select('*')
        .order('Entity Name', { ascending: true });

    if (error) {
        console.error('Supabase error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
}