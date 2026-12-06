import Avatar from "./Avatar";

export default function ReceiverCard({ receiver }) {
  return (
    <div className="receiver">
      <Avatar user={{ avatar: receiver.avatar, firstName: receiver.firstName, lastName: receiver.lastName }} size={44} />
      <div>
        <b>{receiver.name}</b>
        <div className="muted">@{receiver.username}</div>
      </div>
    </div>
  );
}
