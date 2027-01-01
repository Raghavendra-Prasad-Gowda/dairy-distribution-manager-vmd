@api @accountant @access @superadmin
Feature: Accountant limits on past data
  An accountant may work on today's books but not rewrite history. They have no Dairy module, so stock receipts
  and dairy payments are refused outright; lock and unlock of stock entries (which they cannot add, change or
  delete) and new collections are limited to unlocked dates; editing or deleting someone else's collection,
  deleting a bill, loading salesperson dues and reverting a finalised day are refused. An admin is
  not limited. Every refusal comes from the server, so the checks below call the API directly.

  Background:
    Given a throwaway brand "brand"
    And a throwaway product "milk" in brand "brand"
    And a salesperson with a clean ledger "sp"

  # ---- Stock receipts ------------------------------------------------------------------------------

  Scenario Outline: An accountant cannot save stock received on any day
    When accountant calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "<date>", "items": [ { "productId": ${milk.id}, "quantity": 5, "unitPrice": 20 } ] }
      """
    Then the response status is 403
    When admin calls "GET /api/v1/stock-receipts?date=<date>&brandId=${brand.id}"
    Then the JSON list "data" has 0 items

    Examples:
      | date       |
      | ${today-1} |
      | ${today}   |
      | ${today+1} |

  Scenario: An admin can still save stock received on a past day
    When admin calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "items": [ { "productId": ${milk.id}, "quantity": 5, "unitPrice": 20 } ] }
      """
    Then the response status is 200

  Scenario: An admin can unlock a past stock receipt and lock it again
    When admin calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "locked": false }
      """
    Then the response status is 200
    When admin calls "GET /api/v1/stock-receipts/lock?brandId=${brand.id}&date=${today-1}"
    Then the JSON field "data.reopened" equals "true"
    When superadmin calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "locked": true }
      """
    Then the response status is 200

  Scenario: Only the right roles can lock, unlock or submit a stock receipt
    When accountant calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "locked": false }
      """
    Then the response status is 403
    When dispatcher calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "locked": false }
      """
    Then the response status is 403
    When salesman calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "locked": false }
      """
    Then the response status is 403
    When anonymous calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "locked": false }
      """
    Then the response status is 403
    When admin calls "POST /api/v1/stock-receipts/submit" with:
      """
      { "brandId": ${brand.id}, "date": "${today}" }
      """
    Then the response status is 403
    When superadmin calls "POST /api/v1/stock-receipts/submit" with:
      """
      { "brandId": ${brand.id}, "date": "${today}" }
      """
    Then the response status is 403
    When dispatcher calls "POST /api/v1/stock-receipts/submit" with:
      """
      { "brandId": ${brand.id}, "date": "${today}" }
      """
    Then the response status is 403
    When salesman calls "POST /api/v1/stock-receipts/submit" with:
      """
      { "brandId": ${brand.id}, "date": "${today}" }
      """
    Then the response status is 403
    When anonymous calls "POST /api/v1/stock-receipts/submit" with:
      """
      { "brandId": ${brand.id}, "date": "${today}" }
      """
    Then the response status is 403
    When dispatcher calls "GET /api/v1/stock-receipts/lock?brandId=${brand.id}&date=${today-1}"
    Then the response status is 403
    When salesman calls "GET /api/v1/stock-receipts/lock?brandId=${brand.id}&date=${today-1}"
    Then the response status is 403
    When anonymous calls "GET /api/v1/stock-receipts/lock?brandId=${brand.id}&date=${today-1}"
    Then the response status is 403

  Scenario: Lock requests are validated, and future dates are refused
    When admin calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today+2}", "locked": false }
      """
    Then the response status is 400
    When admin calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "20-01-2026", "locked": false }
      """
    Then the response status is 400
    When admin calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "locked": "no" }
      """
    Then the response status is 400
    When admin calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": 0, "date": "${today-1}", "locked": false }
      """
    Then the response status is 400
    When admin calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": 999999999, "date": "${today-1}", "locked": false }
      """
    Then the response status is 400
    When admin calls "GET /api/v1/stock-receipts/lock?brandId=abc&date=${today-1}"
    Then the response status is 400
    When admin calls "GET /api/v1/stock-receipts/lock?brandId=${brand.id}"
    Then the response status is 400

  # ---- Stock entries (dispatches) ------------------------------------------------------------------

  Scenario: An accountant cannot add, change or delete a stock entry, past or today
    Given admin dispatches 2 of "milk" at 22 to "sp" on "${today-2}" remembered as "old"
    When accountant calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today}", "items": [ { "productId": ${milk.id}, "quantity": 2, "unitPrice": 22 } ] }
      """
    Then the response status is 403
    And the error message contains "cannot add, change or delete"
    Given admin dispatches 3 of "milk" at 22 to "sp" on "${today}" remembered as "current"
    When accountant calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today}", "items": [ { "productId": ${milk.id}, "quantity": 9, "unitPrice": 22 } ] }
      """
    Then the response status is 403
    And the error message contains "cannot add, change or delete"
    When accountant calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today-2}", "items": [ { "productId": ${milk.id}, "quantity": 9, "unitPrice": 22 } ] }
      """
    Then the response status is 403
    And the error message contains "cannot add, change or delete"
    When accountant calls "DELETE /api/v1/dispatches/${old.id}"
    Then the response status is 403
    When accountant calls "DELETE /api/v1/dispatches/${current.id}"
    Then the response status is 403
    And the ledger of salesperson "sp" shows:
      | date       | given | closing |
      | ${today-2} | 44    | 44      |
      | ${today}   | 66    | 110     |

  # ---- Lock, unlock and open for entry -------------------------------------------------------------

  Scenario Outline: An accountant cannot lock or unlock a past entry
    Given admin dispatches 2 of "milk" at 22 to "sp" on "${today-2}" remembered as "old"
    When accountant calls "PATCH /api/v1/dispatches/${old.id}/<action>"
    Then the response status is 403
    And the error message contains "today"

    Examples:
      | action |
      | lock   |
      | unlock |

  Scenario Outline: An accountant can lock and unlock today's entry
    Given admin dispatches 2 of "milk" at 22 to "sp" on "${today}" remembered as "current"
    When accountant calls "PATCH /api/v1/dispatches/${current.id}/<action>"
    Then the response status is 200

    Examples:
      | action |
      | lock   |
      | unlock |

  Scenario Outline: An admin can still lock and unlock a past entry
    Given admin dispatches 2 of "milk" at 22 to "sp" on "${today-2}" remembered as "old"
    When admin calls "PATCH /api/v1/dispatches/${old.id}/<action>"
    Then the response status is 200

    Examples:
      | action |
      | lock   |
      | unlock |

  Scenario: An accountant cannot open a past day for entry
    When accountant calls "POST /api/v1/dispatches/open-for-entry" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today-1}" }
      """
    Then the response status is 403
    And the error message contains "today"

  Scenario: An accountant can open today for entry
    When accountant calls "POST /api/v1/dispatches/open-for-entry" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today}" }
      """
    Then the response status is 200

  # ---- Payments and collections --------------------------------------------------------------------

  Scenario: An accountant cannot record a collection dated in the past
    When accountant calls "POST /api/v1/salesperson-payments" with:
      """
      { "salespersonId": ${sp.id}, "paymentDate": "${today-1}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 403
    And the error message contains "locked"
    When admin calls "GET /api/v1/salesperson-payments?salespersonId=${sp.id}"
    Then the JSON list "data" has 0 items

  Scenario: An accountant can record a collection dated today
    When accountant calls "POST /api/v1/salesperson-payments" with:
      """
      { "salespersonId": ${sp.id}, "paymentDate": "${today}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 201
    And I remember the response data as "collection"
    And afterwards admin cleans up with "DELETE /api/v1/salesperson-payments/${collection.id}"

  Scenario: An admin can still record a collection dated in the past
    When admin calls "POST /api/v1/salesperson-payments" with:
      """
      { "salespersonId": ${sp.id}, "paymentDate": "${today-1}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 201

  Scenario: An accountant cannot edit or delete an admin's collection, even dated today
    Given admin collects 40 from "sp" on "${today}" remembered as "collection"
    When accountant calls "PUT /api/v1/salesperson-payments/${collection.id}" with:
      """
      { "amount": 60, "paymentDate": "${today}", "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "DELETE /api/v1/salesperson-payments/${collection.id}"
    Then the response status is 403
    When admin calls "GET /api/v1/salesperson-payments?salespersonId=${sp.id}"
    Then the JSON list "data" has 1 item
    And the JSON amount "data[0].amount" equals "40"

  Scenario: An admin can still edit and delete a payment
    Given admin collects 40 from "sp" on "${today}" remembered as "collection"
    When admin calls "PUT /api/v1/salesperson-payments/${collection.id}" with:
      """
      { "amount": 60, "paymentDate": "${today}", "paymentMode": "Cash" }
      """
    Then the response status is 200
    When admin calls "DELETE /api/v1/salesperson-payments/${collection.id}"
    Then the response status is 200

  # ---- Dues, bills and finalisation ----------------------------------------------------------------

  Scenario: An accountant cannot load dues owed before the app
    When accountant calls "POST /api/v1/salesperson-payments/bulk-topup" with:
      """
      { "paymentDate": "${today}", "notes": "opening dues", "entries": [ { "salespersonId": ${sp.id}, "amount": 500 } ] }
      """
    Then the response status is 403
    When admin calls "GET /api/v1/salesperson-payments?salespersonId=${sp.id}"
    Then the JSON list "data" has 0 items

  Scenario: An accountant can issue a bill but not delete it
    Given admin dispatches 10 of "milk" at 22 to "sp" on "${today-2}"
    When accountant calls "POST /api/v1/bills" with:
      """
      { "salespersonId": ${sp.id}, "from": "${today-3}", "to": "${today-1}" }
      """
    Then the response status is 201
    And I remember the response data as "bill"
    And afterwards admin cleans up with "DELETE /api/v1/bills/${bill.id}"
    When accountant calls "DELETE /api/v1/bills/${bill.id}"
    Then the response status is 403
    When admin calls "GET /api/v1/bills/${bill.id}"
    Then the call succeeds

  Scenario: An accountant cannot revert a finalised day
    When accountant calls "DELETE /api/v1/dispatches/finalize-day"
    Then the response status is 403

  Scenario: An accountant cannot lock a past stock entry by submitting it
    Given admin enables "milk" for everyone at price 22
    When admin calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today-1}", "items": [ { "productId": ${milk.id}, "quantity": 1, "unitPrice": 22 } ] }
      """
    Then the response status is 201
    And I remember the response data as "dispatch"
    And afterwards admin cleans up with "DELETE /api/v1/dispatches/${dispatch.id}"
    When accountant calls "PATCH /api/v1/dispatches/${dispatch.id}/submit"
    Then the response status is 403
