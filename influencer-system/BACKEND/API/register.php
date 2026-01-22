<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if(
    !empty($data->username) &&
    !empty($data->email) &&
    !empty($data->password) &&
    !empty($data->user_type)
) {
    // Check if user exists
    $query = "SELECT id FROM users WHERE email = ? OR username = ?";
    $stmt = $db->prepare($query);
    $stmt->execute([$data->email, $data->username]);
    
    if($stmt->rowCount() > 0) {
        http_response_code(400);
        echo json_encode(array("message" => "User already exists."));
        exit;
    }
    
    // Insert user
    $query = "INSERT INTO users (username, email, password, user_type) VALUES (?, ?, ?, ?)";
    $stmt = $db->prepare($query);
    
    $password_hash = password_hash($data->password, PASSWORD_BCRYPT);
    
    if($stmt->execute([$data->username, $data->email, $password_hash, $data->user_type])) {
        $user_id = $db->lastInsertId();
        
        // Create profile based on user type
        if($data->user_type == 'influencer' && !empty($data->full_name)) {
            $query = "INSERT INTO influencers (user_id, full_name, bio, category) VALUES (?, ?, ?, ?)";
            $stmt = $db->prepare($query);
            $stmt->execute([$user_id, $data->full_name, $data->bio ?? '', $data->category ?? 'lifestyle']);
        } elseif($data->user_type == 'brand' && !empty($data->company_name)) {
            $query = "INSERT INTO brands (user_id, company_name, industry, description) VALUES (?, ?, ?, ?)";
            $stmt = $db->prepare($query);
            $stmt->execute([$user_id, $data->company_name, $data->industry ?? '', $data->description ?? '']);
        }
        
        http_response_code(201);
        echo json_encode(array(
            "message" => "User created successfully.",
            "user_id" => $user_id
        ));
    } else {
        http_response_code(503);
        echo json_encode(array("message" => "Unable to create user."));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Unable to create user. Data is incomplete."));
}
?>