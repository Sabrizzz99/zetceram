import { createContext, useCallback, useContext, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { projectTypes, quoteSchema, requestTitles, timelines, wilayas, type QuoteInput, type RequestType } from "../lib/quote";
import { sendQuoteRequest } from "../lib/quote.functions";
import { BrandLogo } from "./brand-logo";
import { Modal } from "./modal";
import { Button } from "./ui/button";

type QuoteRequestOptions = { type?: RequestType; products?: string; projectType?: (typeof projectTypes)[number] };
type OpenRequest = Required<Pick<QuoteRequestOptions, "type">> & QuoteRequestOptions & { key: number };

const QuoteContext = createContext<(options?: QuoteRequestOptions) => void>(() => {});

/** Opens the professional request form from anywhere in the site. */
export function useQuote() {
  return useContext(QuoteContext);
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<OpenRequest | null>(null);
  const open = useCallback((options: QuoteRequestOptions = {}) => setRequest({ type: "devis", ...options, key: Date.now() }), []);
  const close = useCallback(() => setRequest(null), []);
  return (
    <QuoteContext.Provider value={open}>
      {children}
      <Modal item={request} onClose={close} label={request ? requestTitles[request.type] : "Demande"} panelClassName="max-w-3xl">
        {(r) => <QuoteForm key={r.key} request={r} onClose={close} />}
      </Modal>
    </QuoteContext.Provider>
  );
}

const intros: Record<RequestType, string> = {
  devis: "Décrivez votre projet : notre équipe commerciale vous répond avec une proposition adaptée à vos volumes.",
  echantillon: "Indiquez les modèles souhaités : nous revenons vers vous pour l’envoi des échantillons.",
  "fiche-technique": "Indiquez les modèles concernés : nous vous transmettons la fiche technique correspondante.",
  disponibilite: "Indiquez le modèle recherché et votre wilaya : nous vérifions sa disponibilité auprès du grossiste ou du détaillant le plus proche de chez vous.",
};

const field = "mt-1.5 block h-11 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground transition-colors duration-150 placeholder:text-muted-foreground/70 hover:border-foreground/40 aria-[invalid=true]:border-destructive";
type FieldName = Exclude<keyof QuoteInput, "requestType">;

function QuoteForm({ request, onClose }: { request: OpenRequest; onClose: () => void }) {
  const send = useServerFn(sendQuoteRequest);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const mutation = useMutation({
    mutationFn: async (data: QuoteInput) => {
      const result = await send({ data });
      if (!result.ok) throw new Error("save failed");
      return result;
    },
  });
  const title = requestTitles[request.type];
  const visitor = request.type === "disponibilite";

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "");
    if (read("website")) return; // filled only by bots
    const raw = { requestType: request.type, name: read("name"), company: read("company"), jobTitle: read("jobTitle"), phone: read("phone"), email: read("email"), wilaya: read("wilaya"), commune: read("commune"), projectType: read("projectType"), surfaceM2: read("surfaceM2"), products: read("products"), timeline: read("timeline"), message: read("message") };
    const parsed = quoteSchema.safeParse(raw);
    if (!parsed.success) {
      const next: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) {
        const name = issue.path[0] as FieldName;
        next[name] ??= issue.message;
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    mutation.mutate(raw as QuoteInput);
  };

  const props = useMemo(
    () => (name: FieldName) => ({ id: `quote-${name}`, name, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `quote-${name}-error` : undefined, className: field }),
    [errors],
  );
  const Label = ({ name, children, optional }: { name: FieldName; children: ReactNode; optional?: boolean }) => (
    <label htmlFor={`quote-${name}`} className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
      {children} {optional ? <span className="normal-case tracking-normal text-muted-foreground/70">(facultatif)</span> : <span aria-hidden="true" className="text-terracotta-deep">*</span>}
    </label>
  );
  const Problem = ({ name }: { name: FieldName }) => (errors[name] ? <p id={`quote-${name}-error`} className="mt-1 text-xs text-destructive">{errors[name]}</p> : null);

  if (mutation.isSuccess) {
    return (
      <div className="px-6 py-14 text-center sm:px-10" role="status">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-terracotta/10 text-terracotta-deep"><Check /></span>
        <h2 className="mt-5 text-3xl">Demande envoyée</h2>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-muted-foreground">Merci. Votre demande a bien été enregistrée. {visitor ? "Nous vérifions la disponibilité auprès du revendeur le plus proche de chez vous et revenons vers vous." : "Elle sera traitée par notre équipe commerciale."}</p>
        <div className="mt-7"><Button onClick={onClose}>Fermer</Button></div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="px-5 pb-8 pt-6 sm:px-10 sm:pb-10 sm:pt-8">
      <BrandLogo className="[&_img]:h-14" />
      <p className="mt-5 text-xs uppercase tracking-[0.2em] text-terracotta-deep">{visitor ? "Près de chez vous" : "Espace professionnels"}</p>
      <h2 className="mt-2 text-3xl sm:text-4xl">{title}</h2>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{intros[request.type]}</p>

      <div className="mt-7 grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <div><Label name="name">Nom</Label><input {...props("name")} autoComplete="name" maxLength={120} /><Problem name="name" /></div>
        {!visitor && <div><Label name="company">Société</Label><input {...props("company")} autoComplete="organization" maxLength={160} /><Problem name="company" /></div>}
        {!visitor && <div><Label name="jobTitle" optional>Fonction</Label><input {...props("jobTitle")} autoComplete="organization-title" maxLength={120} /><Problem name="jobTitle" /></div>}
        <div><Label name="phone">Téléphone</Label><input {...props("phone")} type="tel" autoComplete="tel" maxLength={30} /><Problem name="phone" /></div>
        <div><Label name="email" optional={visitor}>E-mail</Label><input {...props("email")} type="email" autoComplete="email" maxLength={255} /><Problem name="email" /></div>
        <div>
          <Label name="wilaya">Wilaya</Label>
          <select {...props("wilaya")} defaultValue=""><option value="" disabled>Choisir…</option>{wilayas.map((w) => <option key={w}>{w}</option>)}</select>
          <Problem name="wilaya" />
        </div>
        <div><Label name="commune" optional>Commune</Label><input {...props("commune")} autoComplete="address-level2" maxLength={120} /><Problem name="commune" /></div>
        {!visitor && <div>
          <Label name="projectType">Type de projet</Label>
          <select {...props("projectType")} defaultValue={request.projectType ?? ""}><option value="" disabled>Choisir…</option>{projectTypes.map((t) => <option key={t}>{t}</option>)}</select>
          <Problem name="projectType" />
        </div>}
        <div><Label name="surfaceM2" optional>Surface estimée (m²)</Label><input {...props("surfaceM2")} type="number" inputMode="decimal" min={1} step="any" /><Problem name="surfaceM2" /></div>
        <div><Label name="products" optional>{visitor ? "Modèles recherchés" : "Produits d’intérêt"}</Label><input {...props("products")} defaultValue={request.products ?? ""} placeholder="Modèles, formats…" maxLength={500} /><Problem name="products" /></div>
        {visitor && <div><Label name="company" optional>Société</Label><input {...props("company")} autoComplete="organization" placeholder="Si vous êtes professionnel" maxLength={160} /><Problem name="company" /></div>}
        {!visitor && <div>
          <Label name="timeline" optional>Délai souhaité</Label>
          <select {...props("timeline")} defaultValue=""><option value="">Non précisé</option>{timelines.map((t) => <option key={t}>{t}</option>)}</select>
          <Problem name="timeline" />
        </div>}
        <div className="sm:col-span-2"><Label name="message" optional>Message</Label><textarea {...props("message")} rows={4} maxLength={2000} className={`${field} h-auto py-2.5`} /><Problem name="message" /></div>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {mutation.isError && <p role="alert" className="mt-5 rounded-sm border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">L’envoi n’a pas abouti. Vérifiez votre connexion puis réessayez.</p>}
      <div className="mt-7 flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Envoi en cours…" : "Envoyer la demande"}</Button>
        <p className="text-xs text-muted-foreground"><span className="text-terracotta-deep">*</span> Champs obligatoires</p>
      </div>
    </form>
  );
}
