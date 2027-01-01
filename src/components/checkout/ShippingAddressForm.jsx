"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ShippingAddressForm({
  formValues,
  errors,
  hasAutoFillProfile,
  provinsiList,
  kotaList,
  isLoadingKota,
  kotaError,
  disabled,
  onFieldChange,
  onFieldBlur,
  onProvinsiChange,
  onKotaChange,
  onRetryKota,
}) {
  return (
    <Card className="rounded-xl border border-border-warm bg-surface py-0 ring-0">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 px-5 pt-5 pb-0">
        <CardTitle className="text-base font-semibold text-foreground">
          Alamat Pengiriman
        </CardTitle>

        {hasAutoFillProfile && (
          <Badge
            variant="secondary"
            className="h-auto rounded-full bg-secondary-tint px-2.5 py-1 text-xs font-medium text-secondary"
          >
            Diisi otomatis dari profil
          </Badge>
        )}
      </CardHeader>

      <CardContent className="space-y-4 p-5">
        {/* Nama Penerima */}
        <div className="space-y-1.5">
          <Label
            htmlFor="checkout-nama"
            className="text-sm font-medium text-foreground"
          >
            Nama Penerima
          </Label>
          <Input
            id="checkout-nama"
            type="text"
            autoComplete="name"
            disabled={disabled}
            value={formValues.namaPenerima}
            onChange={(e) => onFieldChange("namaPenerima", e.target.value)}
            onBlur={() => onFieldBlur("namaPenerima")}
            aria-invalid={Boolean(errors.namaPenerima)}
            aria-describedby={errors.namaPenerima ? "error-nama" : undefined}
            placeholder="Contoh: Siti Rahma"
            className="min-h-11 rounded-lg border-border-control bg-surface px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-focus-ring"
          />
          {errors.namaPenerima && (
            <p id="error-nama" role="alert" className="text-xs text-danger">
              {errors.namaPenerima}
            </p>
          )}
        </div>

        {/* Nomor HP Penerima */}
        <div className="space-y-1.5">
          <Label
            htmlFor="checkout-hp"
            className="text-sm font-medium text-foreground"
          >
            Nomor HP Penerima
          </Label>
          <Input
            id="checkout-hp"
            type="tel"
            autoComplete="tel"
            disabled={disabled}
            value={formValues.noHpPenerima}
            onChange={(e) => onFieldChange("noHpPenerima", e.target.value)}
            onBlur={() => onFieldBlur("noHpPenerima")}
            aria-invalid={Boolean(errors.noHpPenerima)}
            aria-describedby={errors.noHpPenerima ? "error-hp" : undefined}
            placeholder="Contoh: 081234567890"
            className="min-h-11 rounded-lg border-border-control bg-surface px-3 text-sm tabular-nums text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-focus-ring"
          />
          {errors.noHpPenerima && (
            <p id="error-hp" role="alert" className="text-xs text-danger">
              {errors.noHpPenerima}
            </p>
          )}
        </div>

        {/* Provinsi */}
        <div className="space-y-1.5">
          <Label
            htmlFor="checkout-provinsi"
            className="text-sm font-medium text-foreground"
          >
            Provinsi
          </Label>
          <Select
            value={formValues.kodeProvinsi}
            onValueChange={onProvinsiChange}
            disabled={disabled}
          >
            <SelectTrigger
              id="checkout-provinsi"
              aria-invalid={Boolean(errors.kodeProvinsi)}
              aria-describedby={
                errors.kodeProvinsi ? "error-provinsi" : undefined
              }
              className="min-h-11 w-full rounded-lg border-border-control bg-surface px-3 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <SelectValue placeholder="Pilih Provinsi">
                {formValues.provinsi || undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-72 rounded-lg border border-border-warm bg-surface">
              {provinsiList.map((prov) => (
                <SelectItem
                  key={prov.kodeProvinsi}
                  value={prov.kodeProvinsi}
                  className="min-h-11 cursor-pointer py-2 text-sm"
                >
                  {prov.namaProvinsi}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.kodeProvinsi && (
            <p id="error-provinsi" role="alert" className="text-xs text-danger">
              {errors.kodeProvinsi}
            </p>
          )}
        </div>

        {/* Kota / Kabupaten */}
        <div className="space-y-1.5">
          <Label
            htmlFor="checkout-kota"
            className="text-sm font-medium text-foreground"
          >
            Kota / Kabupaten
          </Label>
          <Select
            value={formValues.kodeKota}
            onValueChange={onKotaChange}
            disabled={disabled || !formValues.kodeProvinsi || isLoadingKota}
          >
            <SelectTrigger
              id="checkout-kota"
              aria-invalid={Boolean(errors.kodeKota)}
              aria-describedby={errors.kodeKota ? "error-kota" : undefined}
              className="min-h-11 w-full rounded-lg border-border-control bg-surface px-3 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <SelectValue
                placeholder={
                  !formValues.kodeProvinsi
                    ? "Pilih provinsi terlebih dahulu"
                    : isLoadingKota
                      ? "Memuat kota/kabupaten..."
                      : "Pilih Kota / Kabupaten"
                }
              >
                {formValues.kota || undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-72 rounded-lg border border-border-warm bg-surface">
              {kotaList.map((item) => (
                <SelectItem
                  key={item.kodeKota}
                  value={item.kodeKota}
                  className="min-h-11 cursor-pointer py-2 text-sm"
                >
                  {item.kota}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {kotaError && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-2 text-xs text-danger"
            >
              <span>{kotaError}</span>
              <button
                type="button"
                onClick={onRetryKota}
                className="inline-flex min-h-11 items-center rounded-md px-1 font-medium underline hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Coba lagi
              </button>
            </div>
          )}
          {errors.kodeKota && !kotaError && (
            <p id="error-kota" role="alert" className="text-xs text-danger">
              {errors.kodeKota}
            </p>
          )}
        </div>

        {/* Alamat Lengkap */}
        <div className="space-y-1.5">
          <Label
            htmlFor="checkout-alamat"
            className="text-sm font-medium text-foreground"
          >
            Alamat Lengkap
          </Label>
          <textarea
            id="checkout-alamat"
            rows={3}
            disabled={disabled}
            value={formValues.alamatLengkap}
            onChange={(e) => onFieldChange("alamatLengkap", e.target.value)}
            onBlur={() => onFieldBlur("alamatLengkap")}
            aria-invalid={Boolean(errors.alamatLengkap)}
            aria-describedby={errors.alamatLengkap ? "error-alamat" : undefined}
            placeholder="Nama jalan, nomor rumah, RT/RW, desa/kelurahan, dan kecamatan"
            className="w-full rounded-lg border border-border-control bg-surface px-3 py-2.5 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive"
          />
          {errors.alamatLengkap && (
            <p id="error-alamat" role="alert" className="text-xs text-danger">
              {errors.alamatLengkap}
            </p>
          )}
        </div>

        {/* Catatan untuk Pengirim (Opsional) */}
        <div className="space-y-1.5">
          <Label
            htmlFor="checkout-catatan"
            className="text-sm font-medium text-foreground"
          >
            Catatan untuk Pengirim (Opsional)
          </Label>
          <Input
            id="checkout-catatan"
            type="text"
            maxLength={300}
            disabled={disabled}
            value={formValues.catatanPembeli}
            onChange={(e) => onFieldChange("catatanPembeli", e.target.value)}
            onBlur={() => onFieldBlur("catatanPembeli")}
            aria-invalid={Boolean(errors.catatanPembeli)}
            aria-describedby={
              errors.catatanPembeli ? "error-catatan" : undefined
            }
            placeholder="Contoh: Titip ke pos satpam jika rumah kosong"
            className="min-h-11 rounded-lg border-border-control bg-surface px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-focus-ring"
          />
          {errors.catatanPembeli && (
            <p id="error-catatan" role="alert" className="text-xs text-danger">
              {errors.catatanPembeli}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
