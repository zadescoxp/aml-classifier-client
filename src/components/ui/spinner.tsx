import { cn } from "@/lib/utils"

interface SpinnerProps {
    className?: string
    size?: "sm" | "md" | "lg"
}

export function Spinner({ className, size = "md" }: SpinnerProps) {
    const sizeClasses = {
        sm: "h-4 w-4 border-2",
        md: "h-8 w-8 border-3",
        lg: "h-12 w-12 border-4"
    }

    return (
        <div
            className={cn(
                "animate-spin rounded-full border-gray-300 border-t-gray-900",
                sizeClasses[size],
                className
            )}
        />
    )
}

export function LoadingState({ message = "Loading..." }: { message?: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-12">
            <Spinner size="lg" />
            <p className="mt-4 text-sm text-gray-500">{message}</p>
        </div>
    )
}
