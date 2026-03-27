import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  MapPin,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { useActor } from "../hooks/useActor";

export default function ReportWastePage() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const qc = useQueryClient();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileUploadRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  }

  function getLocation() {
    setLocLoading(true);
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toString());
        setLng(pos.coords.longitude.toString());
        setLocLoading(false);
      },
      (err) => {
        setLocError(err.message);
        setLocLoading(false);
      },
      { timeout: 10000 },
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!actor) {
      setError("Not connected to backend");
      return;
    }
    if (!imageFile) {
      setError("Please select an image");
      return;
    }
    if (!lat || !lng) {
      setError("Please get your location");
      return;
    }
    if (!description.trim()) {
      setError("Please add a description");
      return;
    }

    setError("");
    setSubmitting(true);
    setUploadProgress(0);

    try {
      const bytes = new Uint8Array(await imageFile.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setUploadProgress(pct);
      });

      await actor.submitReport({
        image: blob,
        latitude: Number.parseFloat(lat),
        longitude: Number.parseFloat(lng),
        description: description.trim(),
        address: address.trim() || undefined,
      });

      qc.invalidateQueries({ queryKey: ["allReports"] });
      qc.invalidateQueries({ queryKey: ["myReports"] });
      qc.invalidateQueries({ queryKey: ["stats"] });

      setSuccess(true);
      toast.success("Report submitted successfully!");
      setTimeout(() => navigate({ to: "/my-reports" }), 2000);
    } catch (err: any) {
      setError(err?.message ?? "Failed to submit report");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div
        className="max-w-[600px] mx-auto px-4 py-16 text-center"
        data-ocid="report.success_state"
      >
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Report Submitted!
        </h2>
        <p className="text-muted-foreground">
          Thank you for helping keep your community clean.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-[700px] mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Report Waste
        </h1>
        <p className="text-muted-foreground mb-6">
          Submit a new garbage issue in your area.
        </p>
      </motion.div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">New Report</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image capture */}
            <div className="space-y-2">
              <Label>Photo *</Label>
              {/* biome-ignore lint/a11y/useKeyWithClickEvents: file input trigger */}
              <div
                className="border-2 border-dashed border-border rounded-xl p-4 text-center cursor-pointer hover:border-primary transition-colors"
                onClick={() => fileInputRef.current?.click()}
                data-ocid="report.dropzone"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded-lg object-cover"
                  />
                ) : (
                  <div className="py-6">
                    <Camera className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Tap to take a photo or upload
                    </p>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <input
                  ref={fileUploadRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  data-ocid="report.upload_button"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Camera
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileUploadRef.current?.click()}
                  data-ocid="report.upload_button"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload File
                </Button>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label>Location *</Label>
              <p className="text-xs text-muted-foreground">
                Use GPS auto-detect or type coordinates manually.
              </p>
              <div className="flex gap-2">
                <Input
                  placeholder="Latitude"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="flex-1"
                  data-ocid="report.input"
                />
                <Input
                  placeholder="Longitude"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  className="flex-1"
                  data-ocid="report.input"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={getLocation}
                  disabled={locLoading}
                  data-ocid="report.button"
                >
                  {locLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MapPin className="w-4 h-4" />
                  )}
                </Button>
              </div>
              {locError && (
                <p
                  className="text-destructive text-xs flex items-center gap-1"
                  data-ocid="report.error_state"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  {locError} — You can type coordinates manually above.
                </p>
              )}
              {lat && lng && (
                <p className="text-xs text-primary flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Location captured
                </p>
              )}
            </div>

            {/* Address (optional) */}
            <div className="space-y-2">
              <Label htmlFor="address">
                Address{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Input
                id="address"
                placeholder="e.g. 123 Main St, Springfield"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                data-ocid="report.input"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe the waste issue..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                required
                data-ocid="report.textarea"
              />
            </div>

            {/* Upload progress */}
            {submitting && uploadProgress > 0 && (
              <div className="space-y-1" data-ocid="report.loading_state">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Uploading image...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
              </div>
            )}

            {error && (
              <div
                className="flex items-center gap-2 text-destructive text-sm"
                data-ocid="report.error_state"
              >
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={submitting}
              data-ocid="report.submit_button"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                  Submitting...
                </>
              ) : (
                "Submit Report"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
