@admin
Feature: Quản lý đơn hàng

  Scenario: Admin hủy đơn hàng mới
    Given có một đơn hàng mới
    When admin mở trang chi tiết đơn hàng
    And admin hủy đơn hàng
    Then đơn hàng ở trạng thái "cancelled"
