import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  CircleHelp,
  CloudOff,
  Database,
  FlaskConical,
  Leaf,
  LockKeyhole,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  UserRound,
  X,
} from "lucide-react";
import { api, checkImageApi, uploadDemoImage } from "./lib/api";
import type { User } from "./lib/api";
import {
  cropName,
  datasetRanges,
  features,
  numberLabel,
  profiles,
  rows,
} from "./lib/crops";
import type { CropProfile, Feature } from "./lib/crops";
import "./index.css";

type Section = "overview" | "explore" | "services" | "account";
type AuthMode = "sign-in" | "register" | "reset";
type Notice = { kind: "success" | "error" | "info"; text: string };

const nav = [
  { key: "overview", label: "Overview", icon: BarChart3 },
  { key: "explore", label: "Crop explorer", icon: Sprout },
  { key: "services", label: "Service preview", icon: FlaskConical },
  { key: "account", label: "My account", icon: UserRound },
] as const;

const questions = [
  "What was the name of your first school?",
  "What is your hometown?",
  "What was your first pet called?",
];

function sectionFromHash(): Section {
  const value = window.location.hash.replace("#", "");
  return nav.some((item) => item.key === value)
    ? (value as Section)
    : "overview";
}

function errorText(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function StatusMessage({ notice }: { notice: Notice | null }) {
  if (!notice) return null;
  return (
    <p className={"notice notice-" + notice.kind} role="status">
      {notice.text}
    </p>
  );
}

function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark">
        <Leaf size={22} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span>Farm Forward</span>
    </span>
  );
}

function Metric({
  value,
  label,
  icon: Icon,
}: {
  value: string;
  label: string;
  icon: typeof Database;
}) {
  return (
    <div className="metric">
      <div className="metric-icon">
        <Icon size={20} aria-hidden="true" />
      </div>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function Overview({
  onExplore,
  onServices,
}: {
  onExplore: () => void;
  onServices: () => void;
}) {
  const highlights = ["rice", "maize", "cotton", "coffee"];
  return (
    <>
      <section className="welcome panel-dark">
        <div className="welcome-copy">
          <p className="section-kicker light">A practical view of crop data</p>
          <h2>Start with the conditions in the ground.</h2>
          <p>
            Explore the soil and climate measurements behind 22 crop labels. The
            numbers here describe the dataset, not a field recommendation.
          </p>
          <button className="button button-light" onClick={onExplore}>
            Explore crops <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="field-graphic" aria-hidden="true">
          <div className="field-sun" />
          <div className="field-hill hill-back" />
          <div className="field-hill hill-front" />
          <div className="field-line line-a" />
          <div className="field-line line-b" />
          <div className="field-line line-c" />
          <div className="field-line line-d" />
        </div>
      </section>

      <section className="metric-strip" aria-label="Dataset summary">
        <Metric value="22" label="crop labels" icon={Sprout} />
        <Metric
          value={numberLabel(rows.length, 0)}
          label="dataset records"
          icon={Database}
        />
        <Metric value="7" label="measured inputs" icon={SlidersHorizontal} />
      </section>

      <div className="section-heading">
        <div>
          <p className="section-kicker">Inside the dataset</p>
          <h2>Crop profiles</h2>
        </div>
        <button className="text-link" onClick={onExplore}>
          View all 22 <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="highlight-grid">
        {highlights.map((label) => {
          const crop = profiles.find((item) => item.label === label)!;
          return (
            <button className="crop-tile" key={label} onClick={onExplore}>
              <span className="crop-tile-top">
                <span className="crop-glyph">
                  <Sprout size={23} aria-hidden="true" />
                </span>
                <ChevronRight size={18} aria-hidden="true" />
              </span>
              <strong>{cropName(label)}</strong>
              <span>{crop.count} records</span>
              <span className="crop-tile-bottom">
                <span>Avg. rainfall</span>
                <b>{numberLabel(crop.averages.rainfall)} mm</b>
              </span>
            </button>
          );
        })}
      </div>

      <section className="footnote-band">
        <div className="footnote-icon">
          <CircleHelp size={22} aria-hidden="true" />
        </div>
        <div>
          <h3>What this dashboard can tell you</h3>
          <p>
            It summarizes a college project dataset and lets you inspect crop
            conditions. The prediction endpoints are still prototypes and do not
            produce advice.
          </p>
        </div>
        <button className="text-link" onClick={onServices}>
          See service status <ArrowRight size={17} aria-hidden="true" />
        </button>
      </section>
    </>
  );
}

function RangeBar({ crop, feature }: { crop: CropProfile; feature: Feature }) {
  const total = datasetRanges[feature];
  const range = crop.ranges[feature];
  const span = total.max - total.min || 1;
  const left = Math.max(0, ((range.min - total.min) / span) * 100);
  const width = Math.max(2, ((range.max - range.min) / span) * 100);
  return (
    <div className="range-track" aria-hidden="true">
      <div
        className="range-fill"
        style={{ left: left + "%", width: width + "%" }}
      />
    </div>
  );
}

function Explorer() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("rice");
  const filtered = useMemo(
    () =>
      profiles.filter((crop) =>
        crop.label.includes(query.trim().toLowerCase()),
      ),
    [query],
  );
  const crop = profiles.find((item) => item.label === selected) || profiles[0];
  return (
    <>
      <div className="page-intro">
        <p className="section-kicker">Crop explorer</p>
        <h2>Read the dataset crop by crop.</h2>
        <p>
          Choose a crop to see the recorded ranges and averages for its 100
          examples. Ranges describe these records only.
        </p>
      </div>
      <div className="explorer-layout">
        <section className="panel crop-list-panel" aria-label="Crop list">
          <div className="panel-heading">
            <h3>
              All crops <span className="count-pill">{filtered.length}</span>
            </h3>
          </div>
          <label className="search-field">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search crops</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search crops"
              type="search"
            />
          </label>
          <div className="crop-list">
            {filtered.length ? (
              filtered.map((item) => (
                <button
                  key={item.label}
                  className={
                    "crop-list-item" +
                    (selected === item.label ? " selected" : "")
                  }
                  onClick={() => setSelected(item.label)}
                  aria-current={selected === item.label ? "true" : undefined}
                >
                  <span>{cropName(item.label)}</span>
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              ))
            ) : (
              <p className="empty-list">
                No crops match “{query}”. Try another name.
              </p>
            )}
          </div>
        </section>
        <section className="panel crop-detail" aria-live="polite">
          <div className="detail-top">
            <div>
              <p className="section-kicker">Dataset profile</p>
              <h3>{cropName(crop.label)}</h3>
              <p>Based on {crop.count} records</p>
            </div>
            <span className="detail-leaf">
              <Sprout size={30} aria-hidden="true" />
            </span>
          </div>
          <div className="detail-explainer">
            <Activity size={18} aria-hidden="true" />
            <span>
              The bar shows this crop’s range against the full dataset range.
            </span>
          </div>
          <div className="range-list">
            {features.map((feature) => (
              <div className="range-row" key={feature.key}>
                <div className="range-label">
                  <span>{feature.label}</span>
                  <strong>
                    {numberLabel(crop.averages[feature.key])}
                    {"unit" in feature ? " " + feature.unit : ""} avg.
                  </strong>
                </div>
                <RangeBar crop={crop} feature={feature.key} />
                <div className="range-endpoints">
                  <span>{numberLabel(crop.ranges[feature.key].min)}</span>
                  <span>{numberLabel(crop.ranges[feature.key].max)}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="detail-note">
            Values are aggregated from the included CSV. They are not planting
            thresholds or a recommendation.
          </p>
        </section>
      </div>
    </>
  );
}

const prototypeRoutes = [
  {
    key: "cropRecommendation",
    label: "Crop recommendation",
    detail: "No trained crop model is connected.",
  },
  {
    key: "fertilizerRecommendation",
    label: "Fertilizer recommendation",
    detail: "No fertilizer logic is implemented.",
  },
  {
    key: "pestPrediction",
    label: "Pest prediction",
    detail: "No pest model is connected.",
  },
  {
    key: "plantDiseasePrediction",
    label: "Plant disease prediction",
    detail: "No disease model is connected.",
  },
];

function Services({ online }: { online: boolean | null }) {
  const [results, setResults] = useState<Record<string, Notice>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [imageOnline, setImageOnline] = useState<boolean | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [imageResult, setImageResult] = useState<Notice | null>(null);

  async function checkRoute(key: string) {
    setBusy(key);
    try {
      const result = await api.prototype(key);
      setResults((current) => ({
        ...current,
        [key]: {
          kind: "info",
          text:
            "Endpoint replied: “" +
            (result.message || "Test response") +
            "”. No prediction was generated.",
        },
      }));
    } catch (error) {
      setResults((current) => ({
        ...current,
        [key]: { kind: "error", text: errorText(error) },
      }));
    } finally {
      setBusy(null);
    }
  }

  async function checkImage() {
    setImageOnline(await checkImageApi());
  }

  async function submitImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    setBusy("image");
    try {
      const result = await uploadDemoImage(file);
      setImageResult({
        kind: "info",
        text:
          "Demo endpoint returned " +
          result.prediction +
          ". This is a fixed test value, not a diagnosis.",
      });
    } catch (error) {
      setImageResult({ kind: "error", text: errorText(error) });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="page-intro">
        <p className="section-kicker">Service preview</p>
        <h2>See what is connected.</h2>
        <p>
          These controls show real API responses. Prototype routes are
          deliberately separated from usable crop data.
        </p>
      </div>
      <div className="service-status panel">
        <div className="status-symbol">
          <Database size={23} aria-hidden="true" />
        </div>
        <div>
          <h3>Account API</h3>
          <p>Express server and MongoDB</p>
        </div>
        <span className={"status-label " + (online ? "good" : "quiet")}>
          {online === null ? "Checking" : online ? "Connected" : "Unavailable"}
        </span>
      </div>
      <div className="section-heading compact">
        <div>
          <p className="section-kicker">Development endpoints</p>
          <h2>Prediction routes</h2>
        </div>
        <span className="tag">Prototype only</span>
      </div>
      <div className="service-grid">
        {prototypeRoutes.map((route) => (
          <article className="panel service-card" key={route.key}>
            <span className="service-icon">
              <FlaskConical size={20} aria-hidden="true" />
            </span>
            <h3>{route.label}</h3>
            <p>{route.detail}</p>
            <button
              className="button button-outline"
              disabled={busy === route.key}
              onClick={() => checkRoute(route.key)}
            >
              {busy === route.key ? "Checking…" : "Check endpoint"}{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <StatusMessage notice={results[route.key] || null} />
          </article>
        ))}
      </div>
      <section className="panel image-service">
        <div>
          <p className="section-kicker">Optional Python service</p>
          <h3>Image upload demo</h3>
          <p>
            This endpoint only resizes an image and returns a fixed number. It
            does not run a model or identify a disease.
          </p>
          <button className="text-link" onClick={checkImage}>
            Check image API <ArrowRight size={16} aria-hidden="true" />
          </button>
          {imageOnline !== null && (
            <span
              className={"status-label " + (imageOnline ? "good" : "quiet")}
            >
              {imageOnline ? "Available" : "Not running"}
            </span>
          )}
        </div>
        <form onSubmit={submitImage}>
          <label htmlFor="demo-image">Try a sample image</label>
          <input
            id="demo-image"
            type="file"
            accept="image/*"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
          <button
            className="button button-dark"
            disabled={!file || busy === "image"}
          >
            {busy === "image" ? "Sending…" : "Send to demo endpoint"}
          </button>
          <StatusMessage notice={imageResult} />
        </form>
      </section>
    </>
  );
}

function Account({
  user,
  token,
  onAuth,
  onUser,
  onLogout,
}: {
  user: User | null;
  token: string | null;
  onAuth: (token: string, user: User) => void;
  onUser: (user: User) => void;
  onLogout: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState(user?.userName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState((user?.address || []).join(", "));
  const [question, setQuestion] = useState(questions[0]);
  const [answer, setAnswer] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");

  function switchMode(next: AuthMode) {
    setMode(next);
    setNotice(null);
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      if (mode === "sign-in") {
        const result = await api.login(email.trim(), password);
        onAuth(result.token, result.user);
        setPassword("");
        setNotice({
          kind: "success",
          text: "Signed in. Your account details are ready below.",
        });
      } else if (mode === "register") {
        await api.register({
          userName: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
          address: address.trim() ? [address.trim()] : [],
          security: { question, answer },
        });
        const result = await api.login(email.trim(), password);
        onAuth(result.token, result.user);
        setPassword("");
        setAnswer("");
        setNotice({ kind: "success", text: "Account created and signed in." });
      } else {
        await api.resetPassword({
          email: email.trim(),
          newPassword,
          security: { question, answer },
        });
        setNewPassword("");
        setAnswer("");
        switchMode("sign-in");
        setNotice({
          kind: "success",
          text: "Password reset. Sign in with your new password.",
        });
      }
    } catch (error) {
      setNotice({ kind: "error", text: errorText(error) });
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setBusy(true);
    setNotice(null);
    try {
      const body: Record<string, unknown> = {
        userName: name.trim(),
        phone: phone.trim(),
        address: address.trim() ? [address.trim()] : [],
      };
      if (answer.trim()) body.security = { question, answer: answer.trim() };
      const result = await api.updateProfile(token, body);
      onUser(result.user_withouID);
      setAnswer("");
      setNotice({ kind: "success", text: "Profile saved." });
    } catch (error) {
      setNotice({ kind: "error", text: errorText(error) });
    } finally {
      setBusy(false);
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setBusy(true);
    setNotice(null);
    try {
      await api.changePassword(token, oldPassword, newPassword);
      setOldPassword("");
      setNewPassword("");
      setNotice({ kind: "success", text: "Password changed." });
    } catch (error) {
      setNotice({ kind: "error", text: errorText(error) });
    } finally {
      setBusy(false);
    }
  }

  async function deleteAccount() {
    if (!token || !user || confirmDelete !== "DELETE") return;
    setBusy(true);
    setNotice(null);
    try {
      await api.deleteAccount(token, user.email);
      onLogout();
      setConfirmDelete("");
      setNotice({ kind: "success", text: "Account deleted." });
    } catch (error) {
      setNotice({ kind: "error", text: errorText(error) });
    } finally {
      setBusy(false);
    }
  }

  if (!user)
    return (
      <div className="auth-layout">
        <div className="auth-intro">
          <span className="auth-icon">
            <LockKeyhole size={25} aria-hidden="true" />
          </span>
          <p className="section-kicker">Your workspace</p>
          <h2>
            {mode === "sign-in"
              ? "Welcome back."
              : mode === "register"
                ? "Create an account."
                : "Reset your password."}
          </h2>
          <p>
            Account features use the Node API and require a running MongoDB
            server. The crop explorer is available without signing in.
          </p>
          <div className="auth-side-note">
            <ShieldCheck size={20} aria-hidden="true" />
            <span>Your session is kept in this browser tab.</span>
          </div>
        </div>
        <div className="panel auth-panel">
          <div className="auth-tabs">
            <button
              className={mode === "sign-in" ? "active" : ""}
              onClick={() => switchMode("sign-in")}
            >
              Sign in
            </button>
            <button
              className={mode === "register" ? "active" : ""}
              onClick={() => switchMode("register")}
            >
              Create account
            </button>
          </div>
          <form onSubmit={submitAuth} className="form-stack">
            {mode === "register" && (
              <>
                <label>
                  Full name
                  <input
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                  />
                </label>
                <label>
                  Phone
                  <input
                    required
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    autoComplete="tel"
                  />
                </label>
                <label>
                  Address <span className="optional">optional</span>
                  <input
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    autoComplete="street-address"
                  />
                </label>
              </>
            )}
            <label>
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
              />
            </label>
            {mode !== "reset" && (
              <label>
                Password
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                  minLength={6}
                />
              </label>
            )}
            {mode !== "sign-in" && (
              <>
                <label>
                  Security question
                  <select
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                  >
                    {questions.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Security answer
                  <input
                    required
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    autoComplete="off"
                  />
                </label>
              </>
            )}
            {mode === "reset" && (
              <label>
                New password
                <input
                  required
                  type="password"
                  minLength={6}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  autoComplete="new-password"
                />
              </label>
            )}
            <button className="button button-dark full" disabled={busy}>
              {busy
                ? "Please wait…"
                : mode === "sign-in"
                  ? "Sign in"
                  : mode === "register"
                    ? "Create account"
                    : "Reset password"}{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <StatusMessage notice={notice} />
          </form>
          {mode !== "reset" && (
            <button className="subtle-link" onClick={() => switchMode("reset")}>
              Forgot your password?
            </button>
          )}
        </div>
      </div>
    );

  return (
    <>
      <div className="page-intro account-intro">
        <div>
          <p className="section-kicker">Your account</p>
          <h2>Good to see you, {user.userName.split(" ")[0]}.</h2>
          <p>Keep your details current and manage your account here.</p>
        </div>
        <button className="button button-outline" onClick={onLogout}>
          <LogOut size={17} aria-hidden="true" /> Sign out
        </button>
      </div>
      <StatusMessage notice={notice} />
      <div className="account-grid">
        <form className="panel form-panel" onSubmit={saveProfile}>
          <div className="panel-heading">
            <span className="form-icon">
              <UserRound size={20} aria-hidden="true" />
            </span>
            <div>
              <h3>Profile details</h3>
              <p>Your account information</p>
            </div>
          </div>
          <div className="form-stack">
            <label>
              Full name
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
              />
            </label>
            <label>
              Email
              <input value={user.email} disabled />
            </label>
            <label>
              Phone
              <input
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
              />
            </label>
            <label>
              Address
              <input
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                autoComplete="street-address"
              />
            </label>
            <div className="form-divider" />
            <p className="small-heading">
              Change security question{" "}
              <span className="optional">optional</span>
            </p>
            <label>
              Question
              <select
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
              >
                {questions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              New answer
              <input
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                autoComplete="off"
                placeholder="Leave blank to keep current answer"
              />
            </label>
            <button className="button button-dark" disabled={busy}>
              Save profile <Check size={17} aria-hidden="true" />
            </button>
          </div>
        </form>
        <div className="account-side">
          <form className="panel form-panel" onSubmit={savePassword}>
            <div className="panel-heading">
              <span className="form-icon">
                <LockKeyhole size={20} aria-hidden="true" />
              </span>
              <div>
                <h3>Change password</h3>
                <p>Use your current password to update it</p>
              </div>
            </div>
            <div className="form-stack">
              <label>
                Current password
                <input
                  required
                  type="password"
                  value={oldPassword}
                  onChange={(event) => setOldPassword(event.target.value)}
                  autoComplete="current-password"
                />
              </label>
              <label>
                New password
                <input
                  required
                  type="password"
                  minLength={6}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  autoComplete="new-password"
                />
              </label>
              <button className="button button-outline" disabled={busy}>
                Update password
              </button>
            </div>
          </form>
          <div className="panel danger-panel">
            <h3>Delete account</h3>
            <p>
              This removes your account from the local database. Type DELETE to
              confirm.
            </p>
            <label className="sr-only" htmlFor="confirm-delete">
              Type DELETE to confirm
            </label>
            <input
              id="confirm-delete"
              value={confirmDelete}
              onChange={(event) => setConfirmDelete(event.target.value)}
              placeholder="Type DELETE"
            />
            <button
              className="button button-danger"
              disabled={busy || confirmDelete !== "DELETE"}
              onClick={deleteAccount}
            >
              Delete my account
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function App() {
  const [section, setSection] = useState<Section>(sectionFromHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem("farm-forward-token"),
  );
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const onHash = () => setSection(sectionFromHash());
    window.addEventListener("hashchange", onHash);
    api
      .health()
      .then(() => setOnline(true))
      .catch(() => setOnline(false));
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!token) return;
    api
      .profile(token)
      .then((result) => setUser(result.user_withouID))
      .catch(() => {
        sessionStorage.removeItem("farm-forward-token");
        setToken(null);
        setUser(null);
      });
  }, [token]);

  function navigate(next: Section) {
    window.location.hash = next;
    setSection(next);
    setMenuOpen(false);
  }
  function onAuth(nextToken: string, nextUser: User) {
    sessionStorage.setItem("farm-forward-token", nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }
  function onLogout() {
    sessionStorage.removeItem("farm-forward-token");
    setToken(null);
    setUser(null);
  }

  const title = nav.find((item) => item.key === section)?.label || "Overview";
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className={"sidebar" + (menuOpen ? " sidebar-open" : "")}>
        <div className="sidebar-top">
          <Brand />
          <button
            className="sidebar-close icon-button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <div className="sidebar-caption">FIELD NOTES / 2026</div>
        <nav aria-label="Main navigation" className="nav-list">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                className={"nav-item" + (section === item.key ? " active" : "")}
                onClick={() => navigate(item.key)}
                aria-current={section === item.key ? "page" : undefined}
              >
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                <span>{item.label}</span>
                {section === item.key && <span className="nav-active-dot" />}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-rule" />
          <p>Built as a college project by Ujjwal Saxena.</p>
          <span>Crop data and API prototypes</span>
        </div>
      </aside>
      {menuOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div className="main-area">
        <header className="topbar">
          <button
            className="menu-button icon-button"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={22} />
          </button>
          <span className="topbar-breadcrumb">
            Farm Forward <ChevronRight size={15} aria-hidden="true" />{" "}
            <strong>{title}</strong>
          </span>
          <div className="topbar-actions">
            <span className={"connection " + (online ? "connected" : "")}>
              {online === null ? (
                <Activity size={15} />
              ) : online ? (
                <Check size={15} />
              ) : (
                <CloudOff size={15} />
              )}
              <span>
                {online === null
                  ? "Checking API"
                  : online
                    ? "API connected"
                    : "API offline"}
              </span>
            </span>
            <button
              className="avatar-button"
              onClick={() => navigate("account")}
              aria-label="Open account"
            >
              {user?.userName?.charAt(0).toUpperCase() || (
                <UserRound size={18} />
              )}
            </button>
          </div>
        </header>
        <main id="main" className="content" tabIndex={-1}>
          <div className="page-title">
            <div>
              <p className="section-kicker">Farm Forward / {title}</p>
              <h1>{title}</h1>
            </div>
            <span className="project-badge">
              <Leaf size={15} aria-hidden="true" /> College project
            </span>
          </div>
          {section === "overview" ? (
            <Overview
              onExplore={() => navigate("explore")}
              onServices={() => navigate("services")}
            />
          ) : section === "explore" ? (
            <Explorer />
          ) : section === "services" ? (
            <Services online={online} />
          ) : (
            <Account
              key={user ? user.email : "guest"}
              user={user}
              token={token}
              onAuth={onAuth}
              onUser={setUser}
              onLogout={onLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
