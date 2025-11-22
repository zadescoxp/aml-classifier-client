export interface Transaction {
    ID: number
    Timestamp: string
    "From Bank": number
    Account: string
    "To Bank": number
    "Account.1": string
    "Amount Received": number
    "Receiving Currency": string
    "Amount Paid": number
    "Payment Currency": string
    "Payment Format": string
    "Is Laundering": string
}

export interface Entity {
    ID: number
    "Account Number": string
    "Bank ID": number
    "Bank Name": string
    "Entity ID": string
    "Entity Name": string
}

export interface PredictionResult {
    prediction: number
    confidence: number
}

export interface TransactionWithPrediction extends Transaction {
    predictionResult?: PredictionResult
}
