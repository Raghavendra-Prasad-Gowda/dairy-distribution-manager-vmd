@api @accountant @access @superadmin
Feature: Accountant lock on dairy payments
  The accountant may record a dairy payment only on a brand and date unlocked for them, and may edit or delete
  only payments they recorded on such a date. Finalising the brand's stock receipt locks the date; an admin can unlock it again. An admin is not limited.

  Background:
    Given a throwaway brand "brand"
    And a throwaway product "milk" in brand "brand"
    When accountant calls "POST /api/v1/dairy-payments" with:
      """
      { "brandId": ${brand.id}, "paymentDate": "${today}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 201
    And I remember the response data as "mine"
    And afterwards admin cleans up with "DELETE /api/v1/dairy-payments/${mine.id}"

  Scenario: An accountant can edit and delete their own payment of today
    When accountant calls "GET /api/v1/dairy-payments?brandId=${brand.id}"
    Then the JSON field "data[0].canModify" equals "true"
    When accountant calls "PUT /api/v1/dairy-payments/${mine.id}" with:
      """
      { "paymentDate": "${today}", "amount": 120, "paymentMode": "UPI" }
      """
    Then the response status is 200
    And the JSON amount "data.amount" equals "120"
    When accountant calls "DELETE /api/v1/dairy-payments/${mine.id}"
    Then the response status is 200

  Scenario: An accountant cannot move their payment to a locked or future date
    When accountant calls "PUT /api/v1/dairy-payments/${mine.id}" with:
      """
      { "paymentDate": "${today-1}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "PUT /api/v1/dairy-payments/${mine.id}" with:
      """
      { "paymentDate": "${today+1}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 403

  Scenario: Once an admin unlocks a past date the accountant can enter a missed payment or move one there
    When admin calls "PUT /api/v1/dairy-payments/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today-1}", "locked": false }
      """
    Then the response status is 200
    When accountant calls "POST /api/v1/dairy-payments" with:
      """
      { "brandId": ${brand.id}, "paymentDate": "${today-1}", "amount": 30, "paymentMode": "Cash" }
      """
    Then the response status is 201
    And I remember the response data as "missed"
    And afterwards admin cleans up with "DELETE /api/v1/dairy-payments/${missed.id}"
    When accountant calls "PUT /api/v1/dairy-payments/${mine.id}" with:
      """
      { "paymentDate": "${today-1}", "amount": 100, "paymentMode": "Cash" }
      """
    Then the response status is 200
    # Only the unlocked date is open.
    When accountant calls "POST /api/v1/dairy-payments" with:
      """
      { "brandId": ${brand.id}, "paymentDate": "${today-2}", "amount": 30, "paymentMode": "Cash" }
      """
    Then the response status is 403

  Scenario: An accountant cannot change a payment someone else recorded
    When admin calls "POST /api/v1/dairy-payments" with:
      """
      { "brandId": ${brand.id}, "paymentDate": "${today}", "amount": 50, "paymentMode": "Cash" }
      """
    Then the response status is 201
    And I remember the response data as "theirs"
    And afterwards admin cleans up with "DELETE /api/v1/dairy-payments/${theirs.id}"
    When accountant calls "PUT /api/v1/dairy-payments/${theirs.id}" with:
      """
      { "paymentDate": "${today}", "amount": 1, "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "DELETE /api/v1/dairy-payments/${theirs.id}"
    Then the response status is 403
    When admin calls "DELETE /api/v1/dairy-payments/${mine.id}"
    Then the response status is 200

  Scenario: Finalising the stock receipt locks the payments until an admin unlocks them
    When accountant calls "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today}", "items": [ { "productId": ${milk.id}, "quantity": 5, "unitPrice": 20 } ] }
      """
    Then the response status is 200
    And afterwards admin cleans up with "POST /api/v1/stock-receipts/bulk" with:
      """
      { "brandId": ${brand.id}, "date": "${today}", "items": [ { "productId": ${milk.id}, "quantity": 0, "unitPrice": 20 } ] }
      """
    When accountant calls "POST /api/v1/stock-receipts/submit" with:
      """
      { "brandId": ${brand.id}, "date": "${today}" }
      """
    Then the response status is 200
    When accountant calls "GET /api/v1/dairy-payments/lock?brandId=${brand.id}&date=${today}"
    Then the JSON field "data.locked" equals "true"
    When accountant calls "GET /api/v1/dairy-payments?brandId=${brand.id}"
    Then the JSON field "data[0].canModify" equals "false"
    When accountant calls "PUT /api/v1/dairy-payments/${mine.id}" with:
      """
      { "paymentDate": "${today}", "amount": 120, "paymentMode": "Cash" }
      """
    Then the response status is 403
    When accountant calls "DELETE /api/v1/dairy-payments/${mine.id}"
    Then the response status is 403
    When accountant calls "POST /api/v1/dairy-payments" with:
      """
      { "brandId": ${brand.id}, "paymentDate": "${today}", "amount": 30, "paymentMode": "Cash" }
      """
    Then the response status is 403
    # Unlocking the stock receipt alone leaves the payments locked.
    When admin calls "PUT /api/v1/stock-receipts/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today}", "locked": false }
      """
    Then the response status is 200
    When accountant calls "DELETE /api/v1/dairy-payments/${mine.id}"
    Then the response status is 403
    When admin calls "PUT /api/v1/dairy-payments/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today}", "locked": false }
      """
    Then the response status is 200
    When accountant calls "PUT /api/v1/dairy-payments/${mine.id}" with:
      """
      { "paymentDate": "${today}", "amount": 120, "paymentMode": "Cash" }
      """
    Then the response status is 200
    When superadmin calls "PUT /api/v1/dairy-payments/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today}", "locked": true }
      """
    Then the response status is 200
    When accountant calls "DELETE /api/v1/dairy-payments/${mine.id}"
    Then the response status is 403

  Scenario Outline: Only an admin can lock or unlock payments
    When <role> calls "PUT /api/v1/dairy-payments/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today}", "locked": false }
      """
    Then the response status is 403

    Examples:
      | role       |
      | accountant |
      | dispatcher |
      | salesman   |

  Scenario Outline: A bad lock request is refused
    When admin calls "PUT /api/v1/dairy-payments/lock" with:
      """
      <body>
      """
    Then the response status is 400

    Examples:
      | body |
      | { "date": "${today}", "locked": false } |
      | { "brandId": ${brand.id}, "date": "today", "locked": false } |
      | { "brandId": ${brand.id}, "date": "${today}", "locked": "no" } |
      | { "brandId": ${brand.id}, "date": "${today+1}", "locked": false } |

  Scenario Outline: A bad lock query is refused
    When admin calls "GET /api/v1/dairy-payments/lock?<query>"
    Then the response status is 400

    Examples:
      | query                       |
      | brandId=${brand.id}         |
      | brandId=abc&date=${today}   |

  Scenario: An unlisted date is locked when past and open today
    When admin calls "GET /api/v1/dairy-payments/lock?brandId=${brand.id}&date=${today-1}"
    Then the JSON field "data.locked" equals "true"
    When admin calls "GET /api/v1/dairy-payments/lock?brandId=${brand.id}&date=${today}"
    Then the JSON field "data.locked" equals "false"

  Scenario Outline: A payment without a date is refused
    When accountant calls "POST /api/v1/dairy-payments" with:
      """
      <body>
      """
    Then the response status is 400

    Examples:
      | body |
      | { "brandId": ${brand.id}, "amount": 30, "paymentMode": "Cash" } |
      | { "brandId": ${brand.id}, "paymentDate": "", "amount": 30, "paymentMode": "Cash" } |
