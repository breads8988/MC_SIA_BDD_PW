@admin
Feature: Order management

  Scenario: Admin cancels a new order
    Given a new order exists
    When the admin cancels the order
    Then the order status is "cancelled"
