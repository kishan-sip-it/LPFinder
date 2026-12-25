"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, RotateCcw, Trash2, X } from "lucide-react";
import Button from "./ui/Button";

const MAX_SIDE = 1000;

// Shrink any image to at most 1000px on its longest side as a JPEG data URL.
function shrink(source, width, height) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

// Photo of the missing person: choose from the phone/computer, or take one with the camera.
export default function CameraCapture({ value, onChange }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActive(false);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const start = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      setActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      setError("The camera could not be opened. Allow camera access, or choose a photo instead.");
    }
  };

  const capture = () => {
    const v = videoRef.current;
    if (!v) return;
    onChange(shrink(v, v.videoWidth || 720, v.videoHeight || 720));
    stop();
  };

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("That file isn't a photo. Choose a JPG or PNG image.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("That photo is too large. Choose one under 15 MB.");
      return;
    }
    setError("");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      onChange(shrink(img, img.naturalWidth, img.naturalHeight));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setError("That photo could not be read. Try another one.");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const hasPhoto = value && !value.startsWith("data:image/svg");

  return (
    <div className="space-y-3">
      <div className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-2xl border border-line bg-night/70">
        {active ? (
          <video ref={videoRef} playsInline muted className="size-full object-cover" />
        ) : hasPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Photo you added" className="size-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="grid size-full place-items-center p-6 text-center text-ink-3 hover:text-ink-2"
          >
            <span>
              <ImagePlus aria-hidden="true" className="mx-auto size-12" strokeWidth={1.5} />
              <span className="mt-3 block text-[15px] font-semibold text-ink-2">Add a clear, recent photo</span>
              <span className="mt-1 block text-sm">A face looking at the camera works best.</span>
            </span>
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-alert/10 px-3 py-2 text-sm text-alert ring-1 ring-alert/30">
          {error}
        </p>
      )}

      <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="sr-only" tabIndex={-1} aria-hidden="true" />

      <div className="flex flex-wrap justify-center gap-2">
        {active ? (
          <>
            <Button icon={Camera} onClick={capture}>
              Take photo
            </Button>
            <Button variant="ghost" icon={X} onClick={stop}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button icon={hasPhoto ? RotateCcw : ImagePlus} onClick={() => fileRef.current?.click()}>
              {hasPhoto ? "Change photo" : "Choose a photo"}
            </Button>
            <Button variant="secondary" icon={Camera} onClick={start}>
              Use camera
            </Button>
            {hasPhoto && (
              <Button variant="ghost" icon={Trash2} onClick={() => onChange("")}>
                Remove
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
