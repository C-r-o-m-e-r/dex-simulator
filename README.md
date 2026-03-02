# dex simulator (task 1)

this is a simple script to simulate how a constant-product amm (like uniswap v2) handles swaps and slippage. 

## formulas used
i used the standard x * y = k logic. pool fee is set to 0.3%.

1. amountInWithFee = amountIn * 0.997
2. k = reservIn * reserveOut
3. newReserveIn = reserveIn + amountInWithFee
4. newReserveOut = k / newReserveIn
5. amountOut = reserveOut - newReserveOut

initial price = reserveOut / reserveIn
effective price = amountOut / amountIn
slippage % = ((initial price - effective price) / initial price) * 100

## test scenarios

initial pool size: 1,000,000 token A / 1,000,000 token B.

| swap size | amount in | amount out | effective price | slippage % |
| :--- | :--- | :--- | :--- | :--- |
| small (1%) | 10,000 | 9871.58 | 0.9872 | 1.28% |
| medium (10%) | 100,000 | 90661.09 | 0.9066 | 9.34% |
| large (40%) | 400,000 | 285101.52 | 0.7128 | 28.72% |

## conclussions about slippage

* slippage is barely noticeable on small trades (around 1% of the pool). it's safe to trade.
* as the trade size grows relative to the pool, slippage increases exponentially. swapping 40% of the pool destroys almost 30% of the user's value.
* this happens because the algorithm strictly protects the `k` constant, making the remaining tokens in the pool much more expensive to prevent the pool from being completely drained.