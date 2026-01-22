<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

include_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if(!empty($data->email) && !empty($data->password)) {
    $query = "SELECT id, username, email, password, user_type FROM users WHERE email = ?";
    $stmt = $db->prepare($query);
    $stmt->execute([$data->email]);
    
    if($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        $id = $row['id'];
        $username = $row['username'];
        $email = $row['email'];
        $password_hash = $row['password'];
        $user_type = $row['user_type'];
        
        if(password_verify($data->password, $password_hash)) {
            // Get additional profile info based on user type
            $profile_data = array();
            if($user_type == 'influencer') {
                $query = "SELECT * FROM influencers WHERE user_id = ?";
                $stmt = $db->prepare($query);
                $stmt->execute([$id]);
                $profile_data = $stmt->fetch(PDO::FETCH_ASSOC);
            } elseif($user_type == 'brand') {
                $query = "SELECT * FROM brands WHERE user_id = ?";
                $stmt = $db->prepare($query);
                $stmt->execute([$id]);
                $profile_data = $stmt->fetch(PDO::FETCH_ASSOC);
            }
            
            http_response_code(200);
            echo json_encode(array(
                "message" => "Login successful.",
                "user" => array(
                    "id" => $id,
                    "username" => $username,
                    "email" => $email,
                    "user_type" => $user_type,
                    "profile" => $profile_data
                )
            ));
        } else {
            http_response_code(401);
            echo json_encode(array("message" => "Invalid credentials."));
        }
    } else {
        http_response_code(404);
        echo json_encode(array("message" => "User not found."));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Unable to login. Data is incomplete."));
}
?>