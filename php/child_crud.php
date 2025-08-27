<?php
include 'db.php';
header('Content-Type: application/json');

// Get request type
$action = $_POST['action'] ?? '';

if($action === 'add'){
    $stmt = $conn->prepare("INSERT INTO children (full_name, age, gender, dob, parent_name, contact_number, address, admission_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sissssss",
        $_POST['full_name'],
        $_POST['age'],
        $_POST['gender'],
        $_POST['dob'],
        $_POST['parent_name'],
        $_POST['contact_number'],
        $_POST['address'],
        $_POST['admission_date']
    );
    if($stmt->execute()){
        echo json_encode(['status'=>'success','message'=>'Child added successfully']);
    } else {
        echo json_encode(['status'=>'error','message'=>$stmt->error]);
    }
    $stmt->close();
}

if($action === 'get'){
    $result = $conn->query("SELECT * FROM children ORDER BY child_id DESC");
    $children = $result->fetch_all(MYSQLI_ASSOC);
    echo json_encode($children);
}

if($action === 'delete'){
    $id = intval($_POST['child_id']);
    $conn->query("DELETE FROM children WHERE child_id=$id");
    echo json_encode(['status'=>'success','message'=>'Child deleted']);
}

if($action === 'update'){
    $stmt = $conn->prepare("UPDATE children SET full_name=?, age=?, gender=?, dob=?, parent_name=?, contact_number=?, address=?, admission_date=? WHERE child_id=?");
    $stmt->bind_param("sissssssi",
        $_POST['full_name'],
        $_POST['age'],
        $_POST['gender'],
        $_POST['dob'],
        $_POST['parent_name'],
        $_POST['contact_number'],
        $_POST['address'],
        $_POST['admission_date'],
        $_POST['child_id']
    );
    $stmt->execute();
    echo json_encode(['status'=>'success','message'=>'Child updated']);
}
$conn->close();
?>
