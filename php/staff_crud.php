<?php
include 'db.php';
header('Content-Type: application/json');

$action = $_POST['action'] ?? '';

if($action === 'add'){
    $stmt = $conn->prepare("INSERT INTO staff (full_name, position, qualification, contact_number, email, address, joining_date) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sssssss",
        $_POST['full_name'],
        $_POST['position'],
        $_POST['qualification'],
        $_POST['contact_number'],
        $_POST['email'],
        $_POST['address'],
        $_POST['joining_date']
    );
    $stmt->execute();
    echo json_encode(['status'=>'success','message'=>'Staff added']);
}

if($action === 'get'){
    $result = $conn->query("SELECT * FROM staff ORDER BY staff_id DESC");
    $staff = $result->fetch_all(MYSQLI_ASSOC);
    echo json_encode($staff);
}

if($action === 'delete'){
    $id = intval($_POST['staff_id']);
    $conn->query("DELETE FROM staff WHERE staff_id=$id");
    echo json_encode(['status'=>'success','message'=>'Staff deleted']);
}

if($action === 'update'){
    $stmt = $conn->prepare("UPDATE staff SET full_name=?, position=?, qualification=?, contact_number=?, email=?, address=?, joining_date=? WHERE staff_id=?");
    $stmt->bind_param("sssssssi",
        $_POST['full_name'],
        $_POST['position'],
        $_POST['qualification'],
        $_POST['contact_number'],
        $_POST['email'],
        $_POST['address'],
        $_POST['joining_date'],
        $_POST['staff_id']
    );
    $stmt->execute();
    echo json_encode(['status'=>'success','message'=>'Staff updated']);
}
$conn->close();
?>
