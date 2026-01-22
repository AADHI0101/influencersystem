<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

$category = isset($_GET['category']) ? $_GET['category'] : '';
$min_followers = isset($_GET['min_followers']) ? $_GET['min_followers'] : 0;
$max_price = isset($_GET['max_price']) ? $_GET['max_price'] : 1000000;

$query = "SELECT i.*, u.username, u.email 
          FROM influencers i 
          JOIN users u ON i.user_id = u.id 
          WHERE 1=1";
$params = array();

if(!empty($category)) {
    $query .= " AND i.category = ?";
    $params[] = $category;
}

$query .= " AND i.followers_count >= ?";
$params[] = $min_followers;

$query .= " AND i.min_price <= ?";
$params[] = $max_price;

$query .= " ORDER BY i.followers_count DESC";

$stmt = $db->prepare($query);
$stmt->execute($params);

$influencers = array();
while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $influencers[] = $row;
}

http_response_code(200);
echo json_encode($influencers);
?>