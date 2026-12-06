export default function Avatar({ user, size = 48 }) {
  if (user.avatar) {
    return <img className="avatar" src={user.avatar} width={size} height={size} alt="profile" />;
  }
  const initials = ((user.firstName || "")[0] || "") + ((user.lastName || "")[0] || "");
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {initials.toUpperCase()}
    </div>
  );
}
