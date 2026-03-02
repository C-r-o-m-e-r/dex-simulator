/**
 * dex simulator, constant product (x * y = k)
 */

// pool fee (example 0.3% = 0.003)
const POOL_FEE = 0.003;

/**
 * calculate swap result with fees, new reserves, prices and slippage
 *
 * @param {number} amountIn - user input amount
 * @param {number} reserveIn - input token reserve
 * @param {number} reserveOut - output token reserve
 * @param {number} [fee=POOL_FEE] - fee (0-1)
 * @returns {{
 * amountInAfterFee: number,
 * feeAmount: number,
 * amountOut: number,
 * newReserveIn: number,
 * newReserveOut: number,
 * initialPrice: number,
 * effectivePrice: number,
 * slippage: number
 * }}
 */
function calculateSwap(amountIn, reserveIn, reserveOut, fee = POOL_FEE) {
  if (amountIn <= 0 || reserveIn <= 0 || reserveOut <= 0) {
    throw new Error("amountIn, reserveIn and reserveOut must be positive");
  }

  // fee on input
  const feeAmount = amountIn * fee;
  const amountInAfterFee = amountIn - feeAmount;

  // constant product k
  const k = reserveIn * reserveOut;

  // new input reserve
  const newReserveIn = reserveIn + amountInAfterFee;

  // new output reserve from k
  const newReserveOut = k / newReserveIn;

  // user output amount
  const amountOut = reserveOut - newReserveOut;

  // prices
  const initialPrice = reserveOut / reserveIn;
  const effectivePrice = amountOut / amountIn;

  // slippage percent
  const slippage = ((initialPrice - effectivePrice) / initialPrice) * 100;

  if (amountOut <= 0) {
    throw new Error("amountOut must be positive (check reserves and amountIn)");
  }
  if (newReserveOut <= 0) {
    throw new Error("newReserveOut must be positive");
  }

  return {
    amountInAfterFee,
    feeAmount,
    amountOut,
    newReserveIn,
    newReserveOut,
    initialPrice,
    effectivePrice,
    slippage,
  };
}

// run three scenarios with same start reserves
function runScenarios() {
  const initialReserveIn = 1_000_000;
  const initialReserveOut = 1_000_000;

  const scenarios = [
    { name: "Small (1% of pool)", amountIn: 10_000 },
    { name: "Medium (10% of pool)", amountIn: 100_000 },
    { name: "Large (40% of pool)", amountIn: 400_000 },
  ];

  console.log("=== Constant-Product DEX Explorer ===\n");
  console.log(
    "Initial pool reserves: reserveIn =",
    initialReserveIn,
    ", reserveOut =",
    initialReserveOut,
    "\n"
  );

  for (const scenario of scenarios) {
    const { name, amountIn } = scenario;

    const result = calculateSwap(
      amountIn,
      initialReserveIn,
      initialReserveOut
    );

    const formattedEffectivePrice = result.effectivePrice.toFixed(4);
    const formattedSlippage = result.slippage.toFixed(4);

    console.log(`--- Scenario: ${name} ---`);
    console.log("Given (amountIn):", amountIn);
    console.log("Received (amountOut):", result.amountOut.toFixed(4));
    console.log("Effective price:", formattedEffectivePrice);
    console.log("Slippage (%):", formattedSlippage);
    console.log("");
  }
}

runScenarios();