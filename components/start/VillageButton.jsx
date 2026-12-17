// note is the small text beside the name, such as the block or the distance.
export default function VillageButton({ village, note, chosen, onChoose }) {
  const code = village.village_code || village.code;
  const chosenCode = chosen?.village_code || chosen?.code;
  return (
    <button type="button" aria-pressed={code === chosenCode} onClick={() => onChoose(village)}>
      <b>{village.name}</b>
      <span>{note}</span>
    </button>
  );
}
