

exports.charge = async ({ userId, amountCents }) => {
  console.log(`Simulating charge for user ${userId} amount ${amountCents} cents`);
  // Simulate short delay
  await new Promise(r => setTimeout(r, 100));
  return { success: true, id: 'txn_sim_' + Date.now() };
};

exports.payout = async ({ userId, amountCents }) => {
  console.log(`Simulating payout to user ${userId} amount ${amountCents} cents`);
  await new Promise(r => setTimeout(r, 100));
  return { success: true, id: 'payout_sim_' + Date.now() };
};
