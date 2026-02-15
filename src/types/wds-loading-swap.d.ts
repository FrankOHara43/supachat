declare module "@wds/loading-swap" {
  import * as React from "react"

  interface LoadingSwapProps {
    isLoading: boolean
    children: React.ReactNode
  }

  const LoadingSwap: React.FC<LoadingSwapProps>
  export default LoadingSwap
}
