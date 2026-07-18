// ============================================================
// FILE: src/data/landingContent.ts
// ============================================================
export const NAV_LINKS = [
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#pipeline' },
    { label: 'Studio', href: '#studio' },
    { label: 'Pricing', href: '#pricing' },
] as const

export const PIPELINE_STEPS = [
    {
        icon: 'link' as const,
        title: 'Paste URL',
        description: 'Drop your long-form video link here.',
    },
    {
        icon: 'brain' as const,
        title: 'AI Analysis',
        description: 'GPT-4 finds the most engaging moments.',
    },
    {
        icon: 'crop' as const,
        title: 'Auto-Reframe',
        description: 'Smart face-tracking for 9:16 vertical.',
    },
    {
        icon: 'rocket' as const,
        title: 'Viral Clips',
        description: 'Ready to ship to TikTok and Shorts.',
    },
] as const

export const DEMO_CLIPS = [
    {
        id: '1',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCixSZHaGvFf4BsZEcqDEOSXfy71Em8ywvL2ZCdsgUAO6GlDpjrUxXrMeODFldlSezKERdJs778ERgzfM0s-1wYD9uYPtW3bDrnhd7zCkxs5f10fC7MfZ_TQl0Bm3XahRoDFPiMgG9rvui5O6Ni0Romqkb080vSUzzp4Z-_YFRNGnY5hRqOq6Y6QNIkdTusZ10pz1hmcM3pkqQ6bcqWY6T0T3EaiKPNBEK_t4ZmunHY3J8eXmDbwSG4HZj4OShibDik1AS5C_VxMYQ',
        badge: 'TikTok Ready',
        score: 96,
        quote: '"...the future of AI isn\'t just tools, it\'s seamless integration into our daily flow."',
        duration: '00:45',
    },
    {
        id: '2',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQCbkk0TqF7EEEKbmZ21QZfd9YJJ61pjaw_4mkzl2ALVoHD62JOfhizXntzls1FbXg5-gtfJcAev5MsBUaNnHgvB72low7fLF0XP2iIxlJv4QeWL4VgKxXG4vIROJb2pv5dQgiggm6O69gE55FuxNR7__EjBpn8jX2_MVOsxCoa6G8D8juH4R-5zqChat8rDWPdsBLbVKw5PhMR_suCensKd9MLvhRLt8LyAnCQFH0h4hcWb58rg9ElYCrL_rVYaT-s5au-WJZ4ZY',
        badge: 'Instagram Reel',
        score: 89,
        quote: '"Why you\'re doing productivity wrong and how to fix it in 3 steps..."',
        duration: '01:12',
    },
    {
        id: '3',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_A30eoZ39ReS2zQsBjm7khfTnDnvAlapudtSmsWUJe-GPeC6c38bMOJUhmLEmbFlEhz82jnp5cbFb-ICSMK9aDc_RjXcJVEhghpg3dVNHn14jxg9uOpccVLzim-3R-CisBwGMAOzkVXI0TtDiDEhA-T4-91FH8y6IIt38Uo77NccdaZqTM6hROvOwIygVcYPeQY7dq2tmlmzGaY64aVPuu8yEjzqCmv8B3KJS-0OsQDhQr4-PX867kXU8XE3oaGhp68FsUCN_MMk',
        badge: 'YT Short',
        score: 94,
        quote: '"The incredible final 10 seconds that changed the championship..."',
        duration: '00:58',
    },
] as const

export const STUDIO_FEATURES = [
    {
        title: 'Smart AI Captions',
        description: 'Automatically generated, perfectly timed, and fully customizable typography.',
    },
    {
        title: 'Face-Tracking Zoom',
        description: 'Our AI ensures the speaker is always center-frame, no matter how much they move.',
    },
    {
        title: 'One-Click Multi-Format',
        description: 'Export to 9:16, 1:1, or 4:5 with optimized resolution for every platform.',
    },
] as const

export const STUDIO_MOCKUP_IMAGE =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDi6fTF-jZ6sjzCdruGH15jntus_xXaDpv8tUk-DaFHbCRKw9LefHhjhAvaWe_UG9eyxdq4FsYScJ1tiP9PGDDJA-Rzaoe6qo89oAnDoR_BrqFhDUPWtzZ42cePgGBPfYS-of4nqblHvXeC-WYY-R2SjIsqJeFXfUUTDpT1lwDw9WMCqYn9bPnVXd0p3sRqAG9uL4ayeSyoGCsdCUdla3ZCMw9dXOwgWC1WIiEcgRIFTggynqJrMUzCjrGANKLXUyIDF_FT4XNFa30'

export const FOOTER_PRODUCT_LINKS = [
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#pipeline' },
    { label: 'Studio', href: '#studio' },
    { label: 'Pricing', href: '#pricing' },
] as const

export const FOOTER_RESOURCE_LINKS = [
    { label: 'Resources', href: '#' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
] as const