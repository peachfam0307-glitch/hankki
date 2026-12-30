# ios-app/scripts/add-widget.rb — 홈 화면 위젯(HankkiWidget) 타깃을 Xcode 없이 심는다. add-share-extension.rb 와 같은 방식 (2026-12-30)
require 'xcodeproj'
project = Xcodeproj::Project.open(ARGV[0] || 'ios/App/App.xcodeproj')
app = project.targets.find { |t| t.name == 'App' } or abort 'App target not found'
abort 'HankkiWidget already exists' if project.targets.any? { |t| t.name == 'HankkiWidget' }

ext = project.new_target(:app_extension, 'HankkiWidget', :ios, '17.0', project.products_group, :swift)
ext.frameworks_build_phase.files.dup.each { |bf| ref = bf.file_ref; bf.remove_from_project; ref.remove_from_project if ref }
fw = project.main_group['Frameworks']; fw.remove_from_project if fw && fw.empty?

grp = project.main_group.new_group('HankkiWidget', 'HankkiWidget')
box = grp.new_file('WidgetBox.swift')
ext.add_file_references([box] + %w[WidgetWeek.swift WidgetViews.swift HankkiWidget.swift].map { |f| grp.new_file(f) })
grp.new_file('Info.plist')
grp.new_file('HankkiWidget.entitlements')
ext.add_resources([grp.new_file('Assets.xcassets')])
app.add_file_references([box, project.main_group['App'].new_file('WidgetBridgePlugin.swift')])   # 저장칸은 앱과 위젯이 같은 파일을 쓴다

ext.build_configurations.each do |c|
  s = c.build_settings
  host = app.build_configurations.find { |ac| ac.name == c.name }.build_settings
  s['PRODUCT_BUNDLE_IDENTIFIER']      = 'kr.hankki.app.widget'
  s['INFOPLIST_FILE']                 = 'HankkiWidget/Info.plist'
  s['GENERATE_INFOPLIST_FILE']        = 'NO'
  s['CODE_SIGN_ENTITLEMENTS']         = 'HankkiWidget/HankkiWidget.entitlements'
  s['PRODUCT_NAME']                   = '$(TARGET_NAME)'
  s['SWIFT_VERSION']                  = '5.0'
  s['IPHONEOS_DEPLOYMENT_TARGET']     = '17.0'   # 위젯에서 바로 체크 = iOS 17 부터. 앱 자체는 15 그대로(그 아래 폰은 위젯만 안 보인다)
  s['TARGETED_DEVICE_FAMILY']         = '1,2'
  s['SKIP_INSTALL']                   = 'YES'
  s['APPLICATION_EXTENSION_API_ONLY'] = 'YES'
  s['ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME'] = ''
  s['LD_RUNPATH_SEARCH_PATHS']        = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
  s['MARKETING_VERSION']              = host['MARKETING_VERSION']
  s['CURRENT_PROJECT_VERSION']        = host['CURRENT_PROJECT_VERSION']
  s['CODE_SIGN_STYLE']                = 'Manual'
  s['DEVELOPMENT_TEAM']               = '6YM72N6FPD'
end

app.add_dependency(ext)
embed = app.copy_files_build_phases.find { |p| p.name == 'Embed Foundation Extensions' } or abort 'embed phase not found'
bf = embed.add_file_reference(ext.product_reference)
bf.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
project.save
puts "OK: targets=#{project.targets.map(&:name).join(',')}"
