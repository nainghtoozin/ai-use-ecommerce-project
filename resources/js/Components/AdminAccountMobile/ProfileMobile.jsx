import { User, Mail, Phone, Camera, Save, Loader2 } from 'lucide-react';

export default function ProfileMobile({ auth, profileForm, submitProfile, fileInputRef, avatarPreview, handleAvatarChange, mustVerifyEmail }) {
    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <form onSubmit={submitProfile} className="p-4 space-y-5">
                <div className="flex flex-col items-center">
                    <div className="relative">
                        {avatarPreview ? (
                            <img src={avatarPreview} alt="Preview" className="w-24 h-24 rounded-full object-cover ring-4 ring-gray-100 dark:ring-gray-800 shadow-sm" />
                        ) : auth.user.profile_image_url ? (
                            <img src={auth.user.profile_image_url} alt="Avatar" className="w-24 h-24 rounded-full object-cover ring-4 ring-gray-100 dark:ring-gray-800 shadow-sm" />
                        ) : (
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold ring-4 ring-gray-100 dark:ring-gray-800 shadow-sm">
                                {auth.user.name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md"
                            aria-label="Change photo"
                        >
                            <Camera className="w-4 h-4" />
                        </button>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    </div>
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">JPEG, PNG, GIF, or WebP. Max 2MB.</p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label htmlFor="m_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                id="m_name"
                                type="text"
                                value={profileForm.data.name}
                                onChange={(e) => profileForm.setData('name', e.target.value)}
                                className="w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>
                        {profileForm.errors.name && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{profileForm.errors.name}</p>}
                    </div>

                    <div>
                        <label htmlFor="m_email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                id="m_email"
                                type="email"
                                value={profileForm.data.email}
                                onChange={(e) => profileForm.setData('email', e.target.value)}
                                className="w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>
                        {profileForm.errors.email && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{profileForm.errors.email}</p>}
                    </div>

                    <div>
                        <label htmlFor="m_phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Phone Number</label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                id="m_phone"
                                type="tel"
                                value={profileForm.data.phone}
                                onChange={(e) => profileForm.setData('phone', e.target.value)}
                                className="w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="+95 9xxx xxx xxxx"
                            />
                        </div>
                        {profileForm.errors.phone && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{profileForm.errors.phone}</p>}
                    </div>
                </div>

                {mustVerifyEmail && auth.user.email_verified_at === null && (
                    <div className="flex items-start gap-3 px-4 py-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
                        <div>
                            <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">Email verification required</p>
                            <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">Please verify your email address to access all features.</p>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={profileForm.processing}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 text-sm font-medium transition-colors shadow-sm"
                >
                    {profileForm.processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {profileForm.processing ? 'Saving...' : 'Save Changes'}
                </button>
            </form>
        </div>
    );
}