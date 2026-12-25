@api @accountant @access @superadmin
Feature: Accountant lock on salesperson collections
  The accountant may record a collection only on a salesperson and date unlocked for them, and may edit or delete
  only collections they recorded on such a date. Past dates are locked, today is open until an admin locks it.

  Background:
    Given a salesperson with a clean ledger "sp"
    When accountant calls "POST /api/v1/salesperson-payments" with:
      """
      { "salespersonId": ${sp.id}, "paymentDate": "${today}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 201
    And I remember the response data as "mine"
    And afterwards admin cleans up with "DELETE /api/v1/salesperson-payments/${mine.id}"

  Scenario: An accountant can edit and delete their own collection of today
    When accountant calls "GET /api/v1/salesperson-payments?salespersonId=${sp.id}"
    Then the JSON field "data[0].canModify" equals "true"
    When accountant calls "PUT /api/v1/salesperson-payments/${mine.id}" with:
      """
      { "paymentDate": "${today}", "amount": 120, "paymentMode": "UPI" }
      """
    Then the response status is 200
    And the JSON amount "data.amount" equals "120"
    When accountant calls "DELETE /api/v1/salesperson-payments/${mine.id}"
    Then the response status is 200

  Scenario: A locked date refuses the accountant until an admin unlocks it, and never the admin
    When admin calls "PUT /api/v1/salesperson-payments/lock" with:
      """
      { "salespersonId": ${sp.id}, "date": "${today}", "locked": true }
      """
    Then the response status is 200
    When accountant calls "GET /api/v1/salesperson-payments/lock?salespersonId=${sp.id}&date=${today}"
    Then the JSON field "data.locked" equals "true"
    When accountant calls "GET /api/v1/salesperson-payments?salespersonId=${sp.id}"
    Then the JSON field "data[0].canModify" equals "false"
    When accountant calls "POST /api/v1/salesperson-payments" with:
      """
      { "salespersonId": ${sp.id}, "paymentDate": "${today}", "amount": 30, "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "PUT /api/v1/salesperson-payments/${mine.id}" with:
      """
      { "paymentDate": "${today}", "amount": 120, "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "DELETE /api/v1/salesperson-payments/${mine.id}"
    Then the response status is 403
    When superadmin calls "PUT /api/v1/salesperson-payments/lock" with:
      """
      { "salespersonId": ${sp.id}, "date": "${today}", "locked": false }
      """
    Then the response status is 200
    When accountant calls "DELETE /api/v1/salesperson-payments/${mine.id}"
    Then the response status is 200

  Scenario: An unlocked past date accepts a missed collection and a moved one
    When accountant calls "PUT /api/v1/salesperson-payments/${mine.id}" with:
      """
      { "paymentDate": "${today-1}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "PUT /api/v1/salesperson-payments/${mine.id}" with:
      """
      { "paymentDate": "${today+1}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 403
    When admin calls "PUT /api/v1/salesperson-payments/lock" with:
      """
      { "salespersonId": ${sp.id}, "date": "${today-1}", "locked": false }
      """
    Then the response status is 200
    When accountant calls "POST /api/v1/salesperson-payments" with:
      """
      { "salespersonId": ${sp.id}, "paymentDate": "${today-1}", "amount": 30, "paymentMode": "Cash" }
      """
    Then the response status is 201
    And I remember the response data as "missed"
    And afterwards admin cleans up with "DELETE /api/v1/salesperson-payments/${missed.id}"
    When accountant calls "PUT /api/v1/salesperson-payments/${mine.id}" with:
      """
      { "paymentDate": "${today-1}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 200
    When accountant calls "POST /api/v1/salesperson-payments" with:
      """
      { "salespersonId": ${sp.id}, "paymentDate": "${today-2}", "amount": 30, "paymentMode": "Cash" }
      """
    Then the response status is 403

  Scenario: An accountant cannot change a collection someone else recorded
    Given admin collects 40 from "sp" on "${today}" remembered as "theirs"
    When accountant calls "PUT /api/v1/salesperson-payments/${theirs.id}" with:
      """
      { "paymentDate": "${today}", "amount": 1, "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "DELETE /api/v1/salesperson-payments/${theirs.id}"
    Then the response status is 403

  Scenario Outline: Only an admin can lock or unlock collections
    When <role> calls "PUT /api/v1/salesperson-payments/lock" with:
      """
      { "salespersonId": ${sp.id}, "date": "${today}", "locked": false }
      """
    Then the response status is 403

    Examples:
      | role       |
      | accountant |
      | dispatcher |
      | salesman   |

  Scenario Outline: Other roles cannot read the lock
    When <role> calls "GET /api/v1/salesperson-payments/lock?salespersonId=${sp.id}&date=${today}"
    Then the response status is 403

    Examples:
      | role       |
      | dispatcher |
      | salesman   |

  Scenario Outline: A bad lock request is refused
    When admin calls "PUT /api/v1/salesperson-payments/lock" with:
      """
      <body>
      """
    Then the response status is 400

    Examples:
      | body |
      | { "date": "${today}", "locked": false } |
      | { "salespersonId": ${sp.id}, "date": "today", "locked": false } |
      | { "salespersonId": ${sp.id}, "date": "${today}", "locked": "no" } |
      | { "salespersonId": ${sp.id}, "date": "${today+1}", "locked": false } |

  Scenario Outline: A bad lock query is refused
    When admin calls "GET /api/v1/salesperson-payments/lock?<query>"
    Then the response status is 400

    Examples:
      | query                           |
      | salespersonId=${sp.id}          |
      | salespersonId=abc&date=${today} |

  # A past date only, locked again at the end: locking today for everyone would disturb other scenarios.
  Scenario: An admin unlocks and locks a date for every salesperson at once
    When admin calls "PUT /api/v1/salesperson-payments/lock-all" with:
      """
      { "date": "${today-2}", "locked": false }
      """
    Then the response status is 200
    When accountant calls "GET /api/v1/salesperson-payments/lock?salespersonId=${sp.id}&date=${today-2}"
    Then the JSON field "data.locked" equals "false"
    When superadmin calls "PUT /api/v1/salesperson-payments/lock-all" with:
      """
      { "date": "${today-2}", "locked": true }
      """
    Then the response status is 200
    When accountant calls "GET /api/v1/salesperson-payments/lock?salespersonId=${sp.id}&date=${today-2}"
    Then the JSON field "data.locked" equals "true"

  Scenario Outline: Only an admin can lock or unlock everyone
    When <role> calls "PUT /api/v1/salesperson-payments/lock-all" with:
      """
      { "date": "${today-2}", "locked": false }
      """
    Then the response status is 403

    Examples:
      | role       |
      | accountant |
      | dispatcher |
      | salesman   |

  Scenario Outline: A bad lock-all request is refused
    When admin calls "PUT /api/v1/salesperson-payments/lock-all" with:
      """
      <body>
      """
    Then the response status is 400

    Examples:
      | body |
      | { "locked": false } |
      | { "date": "${today}" } |
      | { "date": "today", "locked": false } |
      | { "date": "${today+1}", "locked": false } |
