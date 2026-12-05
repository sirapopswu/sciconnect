const { readUsers, writeUsers } = require('../db/user-store');

function normalizeUser(user) {
  return {
    ...user,
    generation: String(user.student_id || '').substring(0, 2),
  };
}

exports.getAllUsers = async (req, res) => {
  const users = readUsers()
    .filter((user) => user.visible !== false)
    .reverse()
    .map(normalizeUser);
  res.json(users);
};

exports.searchUsers = async (req, res) => {
  const { keyword, gender, major, age, gen } = req.query;
  const needle = keyword ? keyword.toLowerCase() : '';
  const users = readUsers()
    .filter((user) => user.visible !== false)
    .filter((user) => !needle || `${user.username || ''} ${user.bio || ''}`.toLowerCase().includes(needle))
    .filter((user) => !gender || user.gender === gender)
    .filter((user) => !major || user.major === major)
    .filter((user) => !age || String(user.age) === String(age))
    .filter((user) => !gen || String(user.student_id || '').startsWith(gen))
    .reverse()
    .map(normalizeUser);
  res.json(users);
};

exports.getUserById = async (req, res) => {
  const { id } = req.params;
  const user = readUsers().find((item) => String(item.id) === String(id));
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(normalizeUser(user));
};

exports.addUser = async (req, res) => {
  const { username, student_id, password, email, major, gender, age, photo, line_url, facebook_url, instagram_url } = req.body;
  if (!username) return res.status(400).json({ message: 'Missing username' });
  if (!password) return res.status(400).json({ message: 'Missing password' });
  if (!student_id) return res.status(400).json({ message: 'Missing student_id' });
  if (!gender) return res.status(400).json({ message: 'Missing gender' });
  const users = readUsers();
  const duplicate = users.find((user) =>
    user.username === username ||
    (email && user.email && user.email.toLowerCase() === email.toLowerCase()) ||
    String(user.student_id) === String(student_id)
  );
  if (duplicate) {
    return res.status(400).json({ success: false, message: 'Username, รหัสนักศึกษา หรือ Email ถูกใช้แล้ว' });
  }
  const user = normalizeUser({
    id: student_id,
    username,
    student_id,
    password,
    email,
    major,
    gender,
    age,
    photo: photo || 'default.png',
    bio: '',
    skills: '[]',
    visible: true,
    line_url: line_url || '',
    facebook_url: facebook_url || '',
    instagram_url: instagram_url || '',
  });
  users.push(user);
  writeUsers(users);
  res.status(201).json({ success: true, user });
};

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (email === 'admin@gmail.com' && password === 'hardcode') {
    return res.json({
      success: true,
      user: {
        id: 'admin',
        username: 'Admin',
        email: 'admin@gmail.com',
        role: 'admin',
        major: 'admin',
        visible: true,
      },
    });
  }

  const user = readUsers().find((item) => item.email && item.email.toLowerCase() === String(email).toLowerCase());
  if (!user) return res.status(401).json({ success: false, message: 'ไม่พบอีเมลนี้ในระบบ' });
  if (user.password !== password) return res.status(401).json({ success: false, message: 'รหัสไม่ถูกต้อง' });
  res.json({ success: true, user: normalizeUser(user) });
};

exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const { username, student_id, password, email, major, gender, age, photo, bio, skills, line_url, facebook_url, instagram_url } = req.body;
  const users = readUsers();
  const index = users.findIndex((user) => String(user.id) === String(id));
  if (index === -1) return res.status(404).json({ message: 'User not found' });
  users[index] = normalizeUser({
    ...users[index],
    ...(username !== undefined && { username }),
    ...(student_id !== undefined && { student_id }),
    ...(password !== undefined && { password }),
    ...(email !== undefined && { email }),
    ...(major !== undefined && { major }),
    ...(gender !== undefined && { gender }),
    ...(age !== undefined && { age }),
    ...(photo !== undefined && { photo }),
    ...(bio !== undefined && { bio }),
    ...(skills !== undefined && { skills }),
    ...(line_url !== undefined && { line_url }),
    ...(facebook_url !== undefined && { facebook_url }),
    ...(instagram_url !== undefined && { instagram_url }),
  });
  writeUsers(users);
  res.json({ success: true, user: users[index] });
};

exports.setUserVisibility = async (req, res) => {
  const { id } = req.params;
  const { visible } = req.body;
  const users = readUsers();
  const index = users.findIndex((user) => String(user.id) === String(id));
  if (index === -1) return res.status(404).json({ message: 'User not found' });
  users[index].visible = visible !== undefined ? visible : true;
  writeUsers(users);
  res.json({ success: true, user: normalizeUser(users[index]) });
};

exports.getAllUsersAdmin = async (req, res) => {
  res.json(readUsers().reverse().map(normalizeUser));
};

exports.deleteUser = async (req, res) => {
  const { id } = req.params;
  const users = readUsers();
  const index = users.findIndex((user) => String(user.id) === String(id));
  if (index === -1) return res.status(404).json({ success: false, message: 'User not found' });
  users.splice(index, 1);
  writeUsers(users);
  res.json({ success: true, message: 'User deleted successfully' });
};
