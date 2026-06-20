/** @type {import('next').NextConfig} */
const nextConfig = {
	typescript: {
		ignoreBuildErrors: true,
	},
	images: {
		localPatterns: [
			{
				pathname: "/api/**"
			}
		]
	}
}

export default nextConfig
