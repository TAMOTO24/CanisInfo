"use client";

import { useState } from "react";
import BreedDetails from "./BreedDetails";

export default function BreedPinAction({ breed }) {
  const [open, setOpen] = useState(false);
  return <>
    <button className="profile-pin-action" type="button" onClick={() => setOpen(true)}>✦ View 2D pin</button>
    {open && <BreedDetails breed={breed} initialPinView onClose={() => setOpen(false)} />}
  </>;
}
