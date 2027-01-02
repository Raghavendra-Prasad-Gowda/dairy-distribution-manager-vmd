// Today's Bill quick-fill is meant to be used once per day per salesperson — once a collection has been
// recorded today that covers today's dispatch (amountPaid for today's balance row has caught up with
// stockGiven), the bill is settled and the button should stop offering itself. Data-driven off the balance row
// (not a click flag) so it stays correct across page reloads and if a payment is edited/deleted.
export function unsettledBill(balance) {
  const given = balance?.stockGiven ?? 0;
  return (balance?.amountPaid ?? 0) >= given ? 0 : given;
}
