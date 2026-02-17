import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { userService } from "../services/api";
import { Card, Button, Input } from "../components/ui";
import "./Profile.css";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({ username: user?.username || "", email: user?.email || "" });
  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "", confirm: "" });
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg({ type: "", text: "" });
    try {
      const { data } = await userService.updateProfile(profileForm);
      setUser(data.user);
      setProfileMsg({ type: "success", text: "Profile updated!" });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.response?.data?.error || "Update failed." });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm) {
      setPwMsg({ type: "error", text: "Passwords do not match." });
      return;
    }
    setPwLoading(true);
    setPwMsg({ type: "", text: "" });
    try {
      await userService.changePassword({ current_password: pwForm.current_password, new_password: pwForm.new_password });
      setPwMsg({ type: "success", text: "Password changed successfully!" });
      setPwForm({ current_password: "", new_password: "", confirm: "" });
    } catch (err) {
      setPwMsg({ type: "error", text: err.response?.data?.error || "Password change failed." });
    } finally {
      setPwLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Are you sure? This will permanently delete your account and all workout data.")) return;
    try {
      await userService.deleteAccount();
      await logout();
      navigate("/login");
    } catch {
      alert("Failed to delete account.");
    }
  };

  return (
    <div className="profile">
      <div className="profile-header">
        <div className="profile-avatar">{user?.username?.[0]?.toUpperCase()}</div>
        <div>
          <h1 className="profile-name">{user?.username}</h1>
          <p className="profile-email">{user?.email}</p>
          <p className="profile-joined">Joined {new Date(user?.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
        </div>
      </div>

      <div className="profile-grid">
        {/* Edit Profile */}
        <Card>
          <h2 className="section-title">Edit Profile</h2>
          {profileMsg.text && (
            <div className={`profile-msg profile-msg--${profileMsg.type}`}>{profileMsg.text}</div>
          )}
          <form onSubmit={handleProfileSave} className="profile-form">
            <Input label="Username" value={profileForm.username}
              onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })} />
            <Input label="Email" type="email" value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
            <Button type="submit" loading={profileLoading}>Save Changes</Button>
          </form>
        </Card>

        {/* Change Password */}
        <Card>
          <h2 className="section-title">Change Password</h2>
          {pwMsg.text && (
            <div className={`profile-msg profile-msg--${pwMsg.type}`}>{pwMsg.text}</div>
          )}
          <form onSubmit={handlePasswordChange} className="profile-form">
            <Input label="Current Password" type="password" value={pwForm.current_password}
              onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })} />
            <Input label="New Password" type="password" value={pwForm.new_password}
              onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })} />
            <Input label="Confirm New Password" type="password" value={pwForm.confirm}
              onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} />
            <Button type="submit" loading={pwLoading}>Update Password</Button>
          </form>
        </Card>
      </div>

      {/* Danger Zone */}
      <Card className="danger-zone">
        <h2 className="section-title danger-title">Danger Zone</h2>
        <div className="danger-row">
          <div>
            <p className="danger-label">Delete Account</p>
            <p className="danger-desc">Permanently delete your account and all workout data. This cannot be undone.</p>
          </div>
          <Button variant="danger" onClick={handleDeleteAccount}>Delete Account</Button>
        </div>
      </Card>
    </div>
  );
}
