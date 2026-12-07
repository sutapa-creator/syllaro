import { XMLBuilder } from 'fast-xml-parser';
import type { Course } from '@syllaro/course-schema';
import { playerFiles, slugify, zipFiles } from './package-files';
import type { Exporter } from './types';


const xmlBuilder = new XMLBuilder({
	ignoreAttributes: false,
	attributeNamePrefix: '@_',
	format: true,
	suppressEmptyNode: true
});

/** imsmanifest.xml: tells the LMS what the package is, which file to launch, and every file it uses. */
export function buildScorm12Manifest(course: Course, packageFiles: readonly string[] = ['index.html', 'course.js', 'player.js']): string {
	const manifest = {
		'?xml': { '@_version': '1.0', '@_encoding': 'UTF-8' },
		manifest: {
			'@_identifier': `syllaro-${course.id}`,
			'@_version': '1.0',
			'@_xmlns': 'http://www.imsproject.org/xsd/imscp_rootv1p1p2',
			'@_xmlns:adlcp': 'http://www.adlnet.org/xsd/adlcp_rootv1p2',
			'@_xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
			'@_xsi:schemaLocation':
				'http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd',
			metadata: { schema: 'ADL SCORM', schemaversion: '1.2' },
			organizations: {
				'@_default': 'org-1',
				organization: {
					'@_identifier': 'org-1',
					title: course.title,
					item: { '@_identifier': 'item-1', '@_identifierref': 'resource-1', '@_isvisible': 'true', title: course.title }
				}
			},
			resources: {
				resource: {
					'@_identifier': 'resource-1',
					'@_type': 'webcontent',
					'@_adlcp:scormtype': 'sco',
					'@_href': 'index.html',
					file: packageFiles.map((href) => ({ '@_href': href }))
				}
			}
		}
	};
	return xmlBuilder.build(manifest) as string;
}

export const scorm12Exporter: Exporter = {
	format: 'scorm12',
	label: 'SCORM 1.2',
	description: 'A zip you upload to almost any LMS. Tracks completion and score.',
	async build(course, assets) {
		const files = playerFiles(course, assets, 'scorm12');
		const bytes = await zipFiles({
			'imsmanifest.xml': buildScorm12Manifest(course, Object.keys(files)),
			...files
		});
		return { fileName: `${slugify(course.title)}-scorm12.zip`, mimeType: 'application/zip', bytes };
	}
};
