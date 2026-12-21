@api @access @accountant @superadmin
Feature: Accountant day-lock and read-only payments
  An accountant records stock, payments and dispatches for TODAY only. Payments and collections that
  already exist cannot be edited or deleted by the accountant, and every other day is locked to them:
  only an admin or superadmin can change it. Admins keep full access to every day.

  Background:
    Given a throwaway brand "brand"
    And a throwaway product "milk" in brand "brand"
    And a salesperson with a clean ledger "sp"

  # ── payments and collections: no edit / delete for the accountant ──

  Scenario Outline: An accountant cannot edit or delete a payment or collection
    When accountant calls "<request>" with:
      """
      { "amount": 10, "paymentDate": "${today}", "paymentMode": "Cash" }
      """
    Then the response status is 403

    Examples:
      | request                                  |
      | PUT /api/v1/dairy-payments/1             |
      | DELETE /api/v1/dairy-payments/1          |
      | PUT /api/v1/salesperson-payments/1       |
      | DELETE /api/v1/salesperson-payments/1    |

  Scenario Outline: An accountant gets 403, not 404, for a payment that does not exist
    When accountant calls "<request>" with:
      """
      { "amount": 10, "paymentDate": "${today}", "paymentMode": "Cash" }
      """
    Then the response status is 403

    Examples:
      | request                                           |
      | PUT /api/v1/dairy-payments/2147483647             |
      | DELETE /api/v1/salesperson-payments/2147483647    |

  Scenario: A refused dairy payment edit and delete leave the ledger untouched
    Given admin receives 10 of "milk" at 20 into "brand" on "${today-2}"
    And admin pays 50 to "brand" on "${today-2}" remembered as "payment"
    When accountant calls "PUT /api/v1/dairy-payments/${payment.id}" with:
      """
      { "amount": 80, "paymentDate": "${today-2}", "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "DELETE /api/v1/dairy-payments/${payment.id}"
    Then the response status is 403
    And the dairy ledger of "brand" shows:
      | date       | stock | paid | closing |
      | ${today-2} | 200   | 50   | 150     |

  Scenario: A refused collection edit and delete leave the ledger untouched
    Given admin dispatches 10 of "milk" at 22 to "sp" on "${today-2}"
    And admin collects 100 from "sp" on "${today-2}" remembered as "payment"
    When accountant calls "PUT /api/v1/salesperson-payments/${payment.id}" with:
      """
      { "amount": 150, "paymentDate": "${today-2}", "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "DELETE /api/v1/salesperson-payments/${payment.id}"
    Then the response status is 403
    And the ledger of salesperson "sp" shows:
      | date       | given | paid | closing |
      | ${today-2} | 220   | 100  | 120     |

  Scenario: An admin can still edit and delete the same payment the accountant was refused
    Given admin receives 10 of "milk" at 20 into "brand" on "${today-2}"
    And admin pays 50 to "brand" on "${today-2}" remembered as "payment"
    When admin calls "PUT /api/v1/dairy-payments/${payment.id}" with:
      """
      { "amount": 80, "paymentDate": "${today-2}", "paymentMode": "Cash" }
      """
    Then the response status is 200
    When admin calls "DELETE /api/v1/dairy-payments/${payment.id}"
    Then the response status is 200

  Scenario: An accountant can still record a new payment and a new collection
    Given admin receives 10 of "milk" at 20 into "brand" on "${today}"
    And admin dispatches 10 of "milk" at 22 to "sp" on "${today}"
    When accountant calls "POST /api/v1/dairy-payments" with:
      """
      { "brandId": ${brand.id}, "paymentDate": "${today}", "amount": 50, "paymentMode": "Cash" }
      """
    Then the response status is 201
    When accountant calls "POST /api/v1/salesperson-payments" with:
      """
      { "salespersonId": ${sp.id}, "paymentDate": "${today}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 201

  # ── stock receipts: today only ──

  Scenario: An accountant cannot save stock received on a past day
    When accountant calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "items": [ { "productId": ${milk.id}, "quantity": 10, "unitPrice": 20 } ] }
      """
    Then the response status is 403
    And the error message contains "locked"
    When admin calls "GET /api/v1/stock-receipts?date=${today-1}&brandId=${brand.id}"
    Then the response status is 200
    And the JSON list "data" has 0 items

  Scenario: An accountant cannot clear a past day's stock either
    Given admin receives 10 of "milk" at 20 into "brand" on "${today-1}"
    When accountant calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "items": [] }
      """
    Then the response status is 403
    And the dairy ledger of "brand" shows:
      | date       | stock | closing |
      | ${today-1} | 200   | 200     |

  Scenario: An accountant can save stock received today
    When accountant calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today}", "items": [ { "productId": ${milk.id}, "quantity": 10, "unitPrice": 20 } ] }
      """
    Then the call succeeds
    And the dairy ledger of "brand" shows:
      | date     | stock | closing |
      | ${today} | 200   | 200     |

  Scenario: An accountant can save stock received for tomorrow
    When accountant calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today+1}", "items": [ { "productId": ${milk.id}, "quantity": 5, "unitPrice": 20 } ] }
      """
    Then the call succeeds

  Scenario: An accountant's stock receipt still obeys the normal date limit
    When accountant calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today+5}", "items": [ { "productId": ${milk.id}, "quantity": 5, "unitPrice": 20 } ] }
      """
    Then the response status is 400

  Scenario: An admin can still save stock received on a past day
    When admin calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "items": [ { "productId": ${milk.id}, "quantity": 10, "unitPrice": 20 } ] }
      """
    Then the call succeeds

  @superadmin
  Scenario: A superadmin can still save stock received on a past day
    When superadmin calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "items": [ { "productId": ${milk.id}, "quantity": 10, "unitPrice": 20 } ] }
      """
    Then the call succeeds

  # ── dispatches: create / edit / clear / delete / lock / unlock / open — today only ──

  Scenario: An accountant cannot save a dispatch on a past day
    When accountant calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today-2}",
        "items": [ { "productId": ${milk.id}, "quantity": 3, "unitPrice": 22 } ] }
      """
    Then the response status is 403
    And the error message contains "locked"
    When admin calls "GET /api/v1/dispatches?salespersonId=${sp.id}&date=${today-2}"
    Then the JSON list "data" has 0 items

  Scenario: An accountant cannot edit, clear or delete a past dispatch
    Given admin dispatches 10 of "milk" at 22 to "sp" on "${today-2}" remembered as "dispatch"
    When accountant calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today-2}",
        "items": [ { "productId": ${milk.id}, "quantity": 99, "unitPrice": 22 } ] }
      """
    Then the response status is 403
    When accountant calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today-2}", "items": [] }
      """
    Then the response status is 403
    When accountant calls "DELETE /api/v1/dispatches/${dispatch.id}"
    Then the response status is 403
    And the ledger of salesperson "sp" shows:
      | date       | given | closing |
      | ${today-2} | 220   | 220     |

  Scenario: An accountant can save, edit and delete today's dispatch
    When accountant calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today}",
        "items": [ { "productId": ${milk.id}, "quantity": 3, "unitPrice": 22 } ] }
      """
    Then the response status is 201
    And I remember the response data as "dispatch"
    And afterwards admin cleans up with "DELETE /api/v1/dispatches/${dispatch.id}"
    When accountant calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today}",
        "items": [ { "productId": ${milk.id}, "quantity": 4, "unitPrice": 22 } ] }
      """
    Then the response status is 200
    And the JSON amount "data.totalAmount" equals "88"
    When accountant calls "DELETE /api/v1/dispatches/${dispatch.id}"
    Then the response status is 200

  Scenario: An admin can still edit and delete a past dispatch
    Given admin dispatches 10 of "milk" at 22 to "sp" on "${today-2}" remembered as "dispatch"
    When admin calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today-2}",
        "items": [ { "productId": ${milk.id}, "quantity": 4, "unitPrice": 22 } ] }
      """
    Then the response status is 200
    When admin calls "DELETE /api/v1/dispatches/${dispatch.id}"
    Then the response status is 200

  Scenario Outline: An accountant cannot lock or unlock a past dispatch
    Given admin dispatches 10 of "milk" at 22 to "sp" on "${today-2}" remembered as "dispatch"
    When accountant calls "PATCH /api/v1/dispatches/${dispatch.id}/<action>"
    Then the response status is 403
    And the error message contains "today"

    Examples:
      | action |
      | lock   |
      | unlock |

  Scenario: An admin can still unlock a past dispatch the accountant was refused
    Given admin dispatches 10 of "milk" at 22 to "sp" on "${today-2}" remembered as "dispatch"
    When accountant calls "PATCH /api/v1/dispatches/${dispatch.id}/unlock"
    Then the response status is 403
    When admin calls "PATCH /api/v1/dispatches/${dispatch.id}/unlock"
    Then the response status is 200

  Scenario Outline: An accountant can lock and unlock today's dispatch
    Given admin dispatches 10 of "milk" at 22 to "sp" on "${today}" remembered as "dispatch"
    When accountant calls "PATCH /api/v1/dispatches/${dispatch.id}/<action>"
    Then the response status is 200

    Examples:
      | action |
      | lock   |
      | unlock |

  Scenario: An accountant cannot open a past day for entry
    When accountant calls "POST /api/v1/dispatches/open-for-entry" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today-2}" }
      """
    Then the response status is 403
    And the error message contains "today"
    When admin calls "GET /api/v1/dispatches?salespersonId=${sp.id}&date=${today-2}"
    Then the JSON list "data" has 0 items

  Scenario: An accountant can open today for entry
    When accountant calls "POST /api/v1/dispatches/open-for-entry" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today}" }
      """
    Then the response status is 200
    And I remember the JSON field "data.dispatchId" as "opened"
    And afterwards admin cleans up with "DELETE /api/v1/dispatches/${opened}"

  Scenario: The dispatcher's own rules are unchanged by the accountant day-lock
    Given admin dispatches 10 of "milk" at 22 to "sp" on "${today-2}" remembered as "dispatch"
    When dispatcher calls "POST /api/v1/dispatches" with:
      """
      { "salespersonId": ${sp.id}, "dispatchDate": "${today}",
        "items": [ { "productId": ${milk.id}, "quantity": 1, "unitPrice": 22 } ] }
      """
    Then the response status is 403
    And the error message contains "Dispatchers cannot"
