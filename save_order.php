<?php
// save_order.php – Receives JSON order and stores in MySQL
// Place this file in: C:/xampp/htdocs/retail_store/

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// ─── DATABASE CONFIG ──────────────────────────────────────────────────────────
$host   = 'localhost';
$dbname = 'shopease_db';
$user   = 'root';
$pass   = '';          // Default XAMPP password is empty
// ─────────────────────────────────────────────────────────────────────────────

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Only POST allowed']);
    exit;
}

$raw   = file_get_contents('php://input');
$order = json_decode($raw, true);

if (!$order || !isset($order['orderId'])) {
    echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
    exit;
}

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // ── Insert into orders table ──
    $stmt = $pdo->prepare("
        INSERT INTO orders
            (order_id, customer_name, customer_phone, customer_email,
             customer_city, customer_address, payment_method,
             total_amount, status, order_json, created_at)
        VALUES
            (:order_id, :name, :phone, :email,
             :city, :address, :payment,
             :total, :status, :json_data, NOW())
    ");

    $stmt->execute([
        ':order_id' => $order['orderId'],
        ':name'     => $order['customer']['name'],
        ':phone'    => $order['customer']['phone'],
        ':email'    => $order['customer']['email'] ?? '',
        ':city'     => $order['customer']['city'],
        ':address'  => $order['customer']['address'],
        ':payment'  => $order['payment'],
        ':total'    => $order['totalAmount'],
        ':status'   => $order['status'],
        ':json_data'=> $raw
    ]);

    // ── Insert individual order items ──
    $itemStmt = $pdo->prepare("
        INSERT INTO order_items
            (order_id, product_id, product_name, price, quantity, subtotal)
        VALUES
            (:order_id, :pid, :pname, :price, :qty, :subtotal)
    ");

    foreach ($order['items'] as $item) {
        $itemStmt->execute([
            ':order_id' => $order['orderId'],
            ':pid'      => $item['id'],
            ':pname'    => $item['name'],
            ':price'    => $item['price'],
            ':qty'      => $item['qty'],
            ':subtotal' => $item['subtotal']
        ]);
    }

    echo json_encode([
        'success'  => true,
        'message'  => 'Order saved successfully!',
        'order_id' => $order['orderId']
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>