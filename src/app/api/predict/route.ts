import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
    const { timestamp, from_bank, account, to_bank, account_1, amount_received, receiving_currency, amount_paid, payment_currency, payment_format } = await request.json();

    const res = await fetch(process.env.BACKEND_URI + '/predict', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ timestamp, from_bank, account, to_bank, account_1, amount_received, receiving_currency, amount_paid, payment_currency, payment_format })
    });

    const data = await res.json();
    return NextResponse.json(data);
}