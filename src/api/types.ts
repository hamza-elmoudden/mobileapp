/**
 * Mirrors the NestJS backend (../aipersonalsylist): prisma/schema.prisma enums, the *.dto.ts
 * request classes and the shapes returned by the services. Dates arrive as ISO strings.
 */

// ---------- Enums ----------

export const GENDERS = ['MALE', 'FEMALE'] as const;
export const CLOTHING_CATEGORIES = [
  'TOP', 'BOTTOM', 'OUTERWEAR', 'SHOES', 'DRESS', 'ACCESSORY', 'BAG', 'OTHER',
] as const;
export const PATTERNS = [
  'SOLID', 'STRIPED', 'PLAID', 'FLORAL', 'DOTTED', 'GRAPHIC', 'CAMO', 'GEOMETRIC', 'OTHER',
] as const;
export const STYLES = [
  'CASUAL', 'FORMAL', 'BUSINESS_CASUAL', 'STREETWEAR', 'SPORT', 'CLASSIC', 'MINIMALIST',
  'ELEGANT', 'BOHEMIAN', 'TRADITIONAL',
] as const;
export const SEASONS = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER', 'ALL_SEASON'] as const;
export const FORMALITIES = [
  'VERY_CASUAL', 'CASUAL', 'SMART_CASUAL', 'BUSINESS_CASUAL', 'FORMAL', 'BLACK_TIE',
] as const;
export const OCCASIONS = [
  'DAILY', 'WORK', 'DATE', 'PARTY', 'WEDDING', 'TRAVEL', 'GYM', 'INTERVIEW', 'MEETING',
  'CASUAL_OUTING', 'RELIGIOUS',
] as const;
export const COLOR_GROUPS = ['WARM', 'COOL', 'NEUTRAL'] as const;
export const BODY_SHAPES = [
  'RECTANGLE', 'TRIANGLE', 'INVERTED_TRIANGLE', 'HOURGLASS', 'OVAL', 'TRAPEZOID', 'ATHLETIC',
] as const;
export const SHOULDER_TYPES = ['NARROW', 'MEDIUM', 'BROAD'] as const;
export const FACE_SHAPES = ['OVAL', 'ROUND', 'SQUARE', 'HEART', 'OBLONG', 'DIAMOND'] as const;
export const SKIN_TONES = [
  'VERY_LIGHT', 'LIGHT', 'MEDIUM_LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK', 'VERY_DARK',
] as const;

export type Gender = (typeof GENDERS)[number];
export type ClothingCategory = (typeof CLOTHING_CATEGORIES)[number];
export type Pattern = (typeof PATTERNS)[number];
export type Style = (typeof STYLES)[number];
export type Season = (typeof SEASONS)[number];
export type Formality = (typeof FORMALITIES)[number];
export type Occasion = (typeof OCCASIONS)[number];
export type ColorGroup = (typeof COLOR_GROUPS)[number];
export type BodyShape = (typeof BODY_SHAPES)[number];
export type ShoulderType = (typeof SHOULDER_TYPES)[number];
export type FaceShape = (typeof FACE_SHAPES)[number];
export type SkinTone = (typeof SKIN_TONES)[number];

export type GenerationType = 'AUTO' | 'ON_DEMAND' | 'AI_DAILY' | 'AI_ADVISOR';
export type OutfitRole =
  | 'TOP' | 'BOTTOM' | 'OUTERWEAR' | 'SHOES' | 'ACCESSORY_1' | 'ACCESSORY_2' | 'BAG' | 'DRESS';
export type Plan = 'FREE' | 'PREMIUM_MONTHLY' | 'PREMIUM_YEARLY';
export type SubStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'TRIAL';
export type AuthProvider = 'LOCAL' | 'GOOGLE' | 'APPLE';
export type PhotoType = 'face' | 'body';
export type ReanalysisReason = 'user_requested' | 'prompt_updated' | 'model_changed';

// ---------- Envelope (TransformInterceptor / HttpExceptionFilter / pagination) ----------

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiFailure {
  success: false;
  data: null;
  /** in the request's Accept-Language */
  message: string;
  /** the same message in English */
  error?: string;
  statusCode: number;
  errors?: string[];
}

export interface PaginationQuery {
  page?: number;
  /** 1-100, default 20 */
  limit?: number;
}

export interface Paginated<T> {
  page: number;
  limit: number;
  total: number;
  items: T[];
}

// ---------- Auth ----------

export interface RegisterDto {
  email: string;
  /** 8-72 characters */
  password: string;
  gender: Gender;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RefreshDto {
  refreshToken: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  /** access token lifetime in seconds */
  expiresIn: number;
}

export interface AuthResult extends AuthTokens {
  user: { id: string; email: string };
}

// ---------- User / profile ----------

export interface UserProfile {
  id: string;
  userId: string;
  gender: Gender;
  height: number | null;
  weight: number | null;
  age: number | null;
  shoeSize: string | null;
  bodyShape: BodyShape | null;
  shoulderType: ShoulderType | null;
  /** JSON string, see BodyProportions */
  bodyProportions: string | null;
  faceShape: FaceShape | null;
  skinTone: SkinTone | null;
  preferredStyles: Style[];
  favoriteColors: string[];
  dislikedColors: string[];
  defaultOccasion: Occasion;
  topSize: string | null;
  bottomSize: string | null;
  dressSize: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Parsed form of UserProfile.bodyProportions after POST /analysis/profile. */
export interface BodyProportions {
  undertone?: 'WARM' | 'COOL' | 'NEUTRAL' | null;
  torso?: 'SHORT' | 'AVERAGE' | 'LONG' | null;
  legs?: 'SHORT' | 'AVERAGE' | 'LONG' | null;
  recommendedColors?: string[];
  colorsToAvoid?: string[];
  summary?: string | null;
  confidence?: number;
  photos?: { face: boolean; body: boolean };
  analyzedAt?: string;
}

export interface UserAccount {
  id: string;
  email: string;
  provider: AuthProvider;
  avatarUrl: string | null;
  createdAt: string;
  profile: UserProfile | null;
  /** API path (needs the bearer token), or null */
  facePhotoUrl: string | null;
  bodyPhotoUrl: string | null;
  subscription: {
    plan: Plan;
    effectivePlan: Plan;
    status: SubStatus;
    endDate: string | null;
  };
}

export interface UpdateProfileDto {
  gender?: Gender;
  /** cm, 50-260 */
  height?: number;
  /** kg, 20-400 */
  weight?: number;
  /** 13-120 */
  age?: number;
  shoeSize?: string;
  bodyShape?: BodyShape;
  shoulderType?: ShoulderType;
  bodyProportions?: string;
  faceShape?: FaceShape;
  skinTone?: SkinTone;
  preferredStyles?: Style[];
  favoriteColors?: string[];
  dislikedColors?: string[];
  defaultOccasion?: Occasion;
  topSize?: string;
  bottomSize?: string;
  dressSize?: string;
}

// ---------- Wardrobe ----------

export interface ItemColorTag {
  id: string;
  itemId: string;
  colorGroup: ColorGroup;
  colorFamily: string;
  brightness: string;
}

/** Item as embedded in outfits (no color tags). */
export interface WardrobeItemBase {
  id: string;
  userId: string;
  /** "/uploads/..." path or https URL */
  imageUrl: string;
  thumbnailUrl: string | null;
  category: ClothingCategory;
  subcategory: string;
  mainColor: string;
  mainColorName: string;
  secondaryColors: string[];
  pattern: Pattern;
  styles: Style[];
  seasons: Season[];
  material: string | null;
  formality: Formality;
  analysisConfidence: number;
  userCategory: string | null;
  userColor: string | null;
  userNotes: string | null;
  brand: string | null;
  isFavorite: boolean;
  timesWorn: number;
  lastWornAt: string | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WardrobeItem extends WardrobeItemBase {
  colorTags: ItemColorTag[];
}

export interface CreateItemDto {
  analysisId?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  category?: ClothingCategory;
  subcategory?: string;
  /** #RRGGBB */
  mainColor?: string;
  mainColorName?: string;
  secondaryColors?: string[];
  pattern?: Pattern;
  styles?: Style[];
  seasons?: Season[];
  material?: string;
  formality?: Formality;
  analysisConfidence?: number;
  userCategory?: string;
  userColor?: string;
  userNotes?: string;
  brand?: string;
}

export interface UpdateItemDto extends Omit<CreateItemDto, 'analysisId'> {
  isFavorite?: boolean;
  isArchived?: boolean;
}

export interface QueryItemsDto extends PaginationQuery {
  category?: ClothingCategory;
  season?: Season;
  /** hex, color group or color name substring */
  color?: string;
  archived?: boolean;
  favorite?: boolean;
  search?: string;
}

// ---------- Upload ----------

export interface UploadResult {
  imageUrl: string;
  mimeType: string;
  size: number;
}

/** A local image picked on the device, sent as the multipart `file` field. */
export interface LocalImage {
  uri: string;
  name: string;
  type: string;
}

// ---------- Analysis ----------

export interface PaletteColor {
  hex: string;
  percentage: number;
  name: string;
}

export interface AnalyzeImageDto {
  imageUrl: string;
}

export interface ReanalyzeDto {
  reason?: ReanalysisReason;
}

export interface BatchReanalyzeDto {
  /** 1-50, default 10 */
  batchSize?: number;
}

export interface BatchReanalyzeResult {
  total: number;
  success: number;
  failed: number;
  skipped: number;
}

/** ClothingAnalysis row without rawResponse. detected* are raw AI labels, not wardrobe enums. */
export interface ClothingAnalysis {
  id: string;
  userId: string;
  itemId: string | null;
  imageUrl: string;
  dominantColor: string;
  dominantColorHsl: { h: number; s: number; l: number };
  colorPalette: PaletteColor[];
  ittenPosition: number;
  colorTemperature: 'WARM' | 'COOL';
  colorValue: 'LIGHT' | 'MEDIUM' | 'DARK';
  colorSaturation: 'VIVID' | 'MUTED' | 'NEUTRAL_SAT';
  isNeutralColor: boolean;
  colorHarmonyTags: string[];
  skinToneHarmonies: unknown;
  detectedCategory: string;
  detectedSubcategory: string | null;
  categoryConfidence: number;
  detectedPattern: string | null;
  patternScale: 'SMALL' | 'MEDIUM' | 'LARGE' | null;
  patternColors: string[] | null;
  textureDescription: string | null;
  detectedMaterial: string | null;
  materialWeight: 'LIGHTWEIGHT' | 'MEDIUM_WEIGHT' | 'HEAVY' | null;
  sheerness: 'OPAQUE' | 'SEMI_SHEER' | 'SHEER' | null;
  stretchLevel: 'NO_STRETCH' | 'SLIGHT' | 'MODERATE' | 'HIGH' | null;
  detectedStyles: string[];
  detectedFormality: string;
  detectedSeasons: string[];
  occasionTags: string[];
  aestheticTags: string[];
  fitType: 'SLIM' | 'REGULAR' | 'RELAXED' | 'OVERSIZED' | null;
  length: 'CROPPED' | 'REGULAR_LENGTH' | 'LONG' | 'MAXI' | null;
  neckline: string | null;
  sleeveLength: string | null;
  silhouetteNotes: string | null;
  aiProvider: string;
  aiModel: string;
  promptVersion: string;
  confidence: number;
  processingTimeMs: number | null;
  tokenCount: number | null;
  /** Prisma Decimal is serialized as a string */
  costUsd: string | null;
  analysisVersion: number;
  isStale: boolean;
  reanalysisReason: string | null;
  createdAt: string;
  updatedAt: string;
}

// ---------- Outfits ----------

export interface OutfitItem {
  id: string;
  outfitId: string;
  wardrobeItemId: string;
  role: OutfitRole;
  position: number;
  isLocked: boolean;
  wardrobeItem: WardrobeItemBase;
}

export interface Outfit {
  id: string;
  userId: string;
  occasion: Occasion;
  season: Season;
  style: Style;
  title: string | null;
  generationType: GenerationType;
  triggerItemId: string | null;
  requestId: string | null;
  /** Explanation (in the request's language) followed by "• tip" lines */
  aiExplanation: string | null;
  /** 0-1 */
  compatibilityScore: number;
  colorScore: number | null;
  styleScore: number | null;
  grade: string | null;
  harmonyType: string | null;
  tips: string[];
  userRating: number | null;
  isVisible: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  items: OutfitItem[];
  isFavorite: boolean;
}

export interface GenerateOutfitDto {
  occasion: Occasion;
  /** defaults to the current season */
  season?: Season;
  style?: Style;
  /** max 500 chars */
  prompt?: string;
  /** max 5 */
  lockedItems?: string[];
  /** max 50 */
  excludeItems?: string[];
  /** 1-10, default 3 */
  count?: number;
}

export interface QueryOutfitsDto extends PaginationQuery {
  occasion?: Occasion;
  generationType?: GenerationType;
  archived?: boolean;
  favorite?: boolean;
}

export interface RateOutfitDto {
  /** 1-5 */
  rating: number;
}

export interface FavoriteResult {
  outfitId: string;
  isFavorite: boolean;
}

export interface ArchiveOutfitResult {
  id: string;
  isArchived: true;
}

export interface RegenerateResult {
  archived: number;
  outfits: Outfit[];
}

// ---------- Subscription ----------

export interface Subscription {
  id: string;
  userId: string;
  plan: Plan;
  status: SubStatus;
  startDate: string;
  endDate: string | null;
  paymentProvider: string | null;
  externalId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionOverview {
  subscription: Subscription;
  effectivePlan: Plan;
  limits: {
    plan: Plan;
    maxWardrobeItems: number;
    autoOutfitsPerItem: number;
    dailyOnDemand: number;
    dailyAiChat: number;
    hasAdvancedAnalysis: boolean;
  };
  usage: { wardrobeItems: number; onDemandToday: number; aiChatToday: number };
}

export interface UpgradePlanDto {
  plan: Plan;
}
