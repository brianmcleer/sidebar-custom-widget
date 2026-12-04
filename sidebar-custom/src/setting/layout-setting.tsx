import {
    AppMode,
    React,
    ReactRedux,
    css,
    classNames,
    APP_FRAME_NAME_IN_BUILDER,
    type IMState,
    getAppStore
} from 'jimu-core'
import { builderAppSync } from 'jimu-for-builder'
import {
    SettingSection,
    SettingRow
} from 'jimu-ui/advanced/setting-components'
import { getTheme2, colorUtils } from 'jimu-theme'
import { BorderSetting, BackgroundSetting, InputUnit } from 'jimu-ui/advanced/style-setting-components'
import { utils } from 'jimu-layouts/layout-runtime'
import { Switch, Select, DistanceUnits, Icon, Button, NumericInput, Collapse, utils as uiUtils, Label, TextInput } from 'jimu-ui'
import { ThemeColorPicker } from 'jimu-ui/basic/color-picker'
import { type IMSidebarConfig, SidebarType, CollapseSides } from '../config'
import { PREDEFINED_TOGGLE_STYLE } from './toggle-button-config'
import { DownOutlined } from 'jimu-icons/outlined/directional/down'
import { DownFilled } from 'jimu-icons/filled/directional/down'
import { DownDoubleOutlined } from 'jimu-icons/outlined/directional/down-double'
import { __setIntl, __t, __tc } from './i18n-t'

// Local structural types for jimu-for-builder's SettingChangeFunction and jimu-ui's
// LinearUnit (type-only; erased at build). Declared here rather than imported so
// Visual Studio's mode B shim can type them.
type SettingChangeFunction = (settings: { id: string, config?: any, [key: string]: any }, ...rest: any[]) => void
interface LinearUnit {
    distance: number
    unit: string
}

const availableUnits = [DistanceUnits.PIXEL, DistanceUnits.PERCENTAGE]

const STYLE_NAMES = ['default', 'rect']

const iconTop = require('./assets/sidebar-top.svg')
const iconBottom = require('./assets/sidebar-bottom.svg')
const iconLeft = require('./assets/sidebar-left.svg')
const iconRight = require('./assets/sidebar-right.svg')

const inputStyle = { width: '7.5rem' }

interface Props {
    widgetId: string
    // direction: SidebarType;
    config: IMSidebarConfig
    onSettingChange: SettingChangeFunction
    formatMessage: (id: string) => string
}

interface StateToProps {
    appMode: AppMode
}

function findToggleBtnStyle(direction: SidebarType, side: CollapseSides) {
    if (direction === SidebarType.Horizontal) {
        return side === CollapseSides.First ? PREDEFINED_TOGGLE_STYLE.left : PREDEFINED_TOGGLE_STYLE.right
    }
    return side === CollapseSides.First ? PREDEFINED_TOGGLE_STYLE.top : PREDEFINED_TOGGLE_STYLE.bottom
}

interface SettingState {
    detectedWidgets: Array<{ id: string; label: string; isController?: boolean }>
    scanning: boolean
}

class Setting extends React.PureComponent<Props & StateToProps, SettingState> {
    declare readonly props: Props & StateToProps
    declare state: SettingState
    declare setState: (state: any, callback?: () => void) => void
    selectedToggleBtnStyle: string

    constructor(props) {
        super(props)
        this.selectedToggleBtnStyle = 'default'
        this.state = {
            detectedWidgets: [],
            scanning: false
        }
    }

    dockHorizontalLeft = () => {
        const { config } = this.props
        const direction = config.direction || SidebarType.Horizontal
        const side = config.collapseSide || CollapseSides.First

        if (direction !== SidebarType.Horizontal || side !== CollapseSides.First) {
            this.updateDockside(SidebarType.Horizontal, CollapseSides.First)
        }
    }

    dockHorizontalRight = () => {
        const { config } = this.props
        const direction = config.direction || SidebarType.Horizontal
        const side = config.collapseSide || CollapseSides.First

        if (direction !== SidebarType.Horizontal || side !== CollapseSides.Second) {
            this.updateDockside(SidebarType.Horizontal, CollapseSides.Second)
        }
    }

    dockVerticalTop = () => {
        const { config } = this.props
        const direction = config.direction || SidebarType.Horizontal
        const side = config.collapseSide || CollapseSides.First

        if (direction !== SidebarType.Vertical || side !== CollapseSides.First) {
            this.updateDockside(SidebarType.Vertical, CollapseSides.First)
        }
    }

    dockVerticalBottom = () => {
        const { config } = this.props
        const direction = config.direction || SidebarType.Horizontal
        const side = config.collapseSide || CollapseSides.First

        if (direction !== SidebarType.Vertical || side !== CollapseSides.Second) {
            this.updateDockside(SidebarType.Vertical, CollapseSides.Second)
        }
    }

    updateDockside(direction: SidebarType, side: CollapseSides) {
        const { config } = this.props
        const toggleBtnTemplate = config.toggleBtn.template || STYLE_NAMES[0]
        const toggleStyle = findToggleBtnStyle(direction, side)[toggleBtnTemplate]
        let newConfig = this.updateToggleBtnStyles(toggleStyle)
        newConfig = newConfig.set('direction', direction).set('collapseSide', side)
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: newConfig
        })
    }

    updateToggleBtnStyles(style) {
        const { config } = this.props
        let newConfig = config;
        [
            'offsetX',
            'offsetY',
            'position',
            'width',
            'height',
            'icon',
            'expandStyle',
            'collapseStyle'
        ].forEach((prop) => {
            newConfig = newConfig.setIn(['toggleBtn', prop], style[prop])
        })
        return newConfig
    }

    updateDefaultState = (e) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.set('defaultState', +e.target.value)
        })
        // clear the widget collapse state
        builderAppSync.publishWidgetStateChangeToApp(this.props.widgetId, 'collapse', undefined)
    }

    updateControllerWidgetId = (e) => {
        const value = e.target.value
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.set('controllerWidgetId', value || undefined)
        })
    }

    clearControllerWidgetId = () => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.set('controllerWidgetId', undefined)
        })
    }

    // ---- Behavior settings (City of Grand Junction enhancements) ----
    // All write through setIn so saved configs without these fields are upgraded
    // in place on first change. Reads in render default to the original behavior.
    private commitConfig = (config) => {
        this.props.onSettingChange({ id: this.props.widgetId, config })
    }

    updateAutoExpandOnTable = (e) => {
        this.commitConfig(this.props.config.setIn(['autoExpand', 'onTable'], e.target.checked))
    }

    updateAutoExpandOnController = (e) => {
        this.commitConfig(this.props.config.setIn(['autoExpand', 'onController'], e.target.checked))
    }

    updateRespectReducedMotion = (e) => {
        this.commitConfig(this.props.config.set('respectReducedMotion', e.target.checked))
    }

    updateKeyboardEnabled = (e) => {
        this.commitConfig(this.props.config.setIn(['keyboard', 'enabled'], e.target.checked))
    }

    updateKeyboardKey = (value: string) => {
        const key = (value || '').trim().slice(0, 1).toLowerCase()
        this.commitConfig(this.props.config.setIn(['keyboard', 'key'], key))
    }

    updateKeyboardCtrl = (e) => {
        this.commitConfig(this.props.config.setIn(['keyboard', 'ctrl'], e.target.checked))
    }

    updateKeyboardAlt = (e) => {
        this.commitConfig(this.props.config.setIn(['keyboard', 'alt'], e.target.checked))
    }

    updateKeyboardShift = (e) => {
        this.commitConfig(this.props.config.setIn(['keyboard', 'shift'], e.target.checked))
    }

    updateResponsiveEnabled = (e) => {
        this.commitConfig(this.props.config.setIn(['responsive', 'enabled'], e.target.checked))
    }

    updateResponsiveBreakpoint = (value: number) => {
        this.commitConfig(this.props.config.setIn(['responsive', 'breakpoint'], value ?? 768))
    }

    updateAutoResizeEnabled = (e) => {
        this.commitConfig(this.props.config.setIn(['autoResize', 'enabled'], e.target.checked))
    }

    updateAutoResizeSize = (value: LinearUnit) => {
        this.commitConfig(this.props.config.setIn(['autoResize', 'expandedSize'], `${value.distance}${value.unit}`))
    }

    updatePeekEnabled = (e) => {
        this.commitConfig(this.props.config.setIn(['peek', 'enabled'], e.target.checked))
    }

    updatePeekDelay = (value: number) => {
        this.commitConfig(this.props.config.setIn(['peek', 'delay'], value ?? 250))
    }

    updateBadgeEnabled = (e) => {
        this.commitConfig(this.props.config.setIn(['badge', 'enabled'], e.target.checked))
    }

    updatePanelHeaderEnabled = (e) => {
        this.commitConfig(this.props.config.setIn(['panelHeader', 'enabled'], e.target.checked))
    }

    updatePublishToggleEnabled = (e) => {
        this.commitConfig(this.props.config.setIn(['publishToggle', 'enabled'], e.target.checked))
    }

    updateDeepLinkEnabled = (e) => {
        this.commitConfig(this.props.config.setIn(['deepLink', 'enabled'], e.target.checked))
    }

    scanForWidgets = () => {
        this.setState({ scanning: true })
        try {
            // Read directly from the ExB Redux store - no HTTP fetch needed
            const state = getAppStore().getState()
            const appConfig = state?.appStateInBuilder?.appConfig || state?.appConfig
            const widgets = appConfig?.widgets

            if (widgets) {
                const allWidgets = Object.entries(widgets)
                    .map(([id, w]: [string, any]) => {
                        const uri = (w.uri || '').toLowerCase()
                        const label = w.label || id
                        const isController = uri.includes('controller')
                        return {
                            id,
                            label: isController ? `⬥ ${label} (${id})` : `${label} (${id})`,
                            isController
                        }
                    })
                    // Controllers first, then alphabetical within each group
                    .sort((a, b) => {
                        if (a.isController !== b.isController) return a.isController ? -1 : 1
                        return a.label.localeCompare(b.label)
                    })
                this.setState({ detectedWidgets: allWidgets })
            } else {
                alert(__t("couldNotReadWidgetsFromApp"))
            }
        } catch (e) {
            console.warn('Sidebar scan error:', e)
        }
        this.setState({ scanning: false })
    }

    updateOverlay = (e) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.set('overlay', e.target.checked)
        })
    }

    updateResizable = (e) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.set('resizable', e.target.checked)
        })
    }

    // EB 1.22: resize limits in pixels; an empty box clears the limit.
    updateResizeLimit = (key: 'min' | 'max', value: number) => {
        const n = Number(value)
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: Number.isFinite(n) && n > 0 ? this.props.config.set(key, Math.round(n)) : (this.props.config as any).without(key)
        })
    }

    updateMinSize = (value: number) => { this.updateResizeLimit('min', value) }
    updateMaxSize = (value: number) => { this.updateResizeLimit('max', value) }

    // EB 1.22: custom toggle tooltips; empty falls back to the default Collapse / Expand.
    updateCollapseTooltip = (value: string) => {
        this.props.onSettingChange({ id: this.props.widgetId, config: this.props.config.set('collapseTooltip', value) })
    }

    updateExpandTooltip = (value: string) => {
        this.props.onSettingChange({ id: this.props.widgetId, config: this.props.config.set('expandTooltip', value) })
    }

    updateSize = (value: LinearUnit) => {
        const { config } = this.props
        let newSize: string

        if (!config.size || config.size.endsWith(value.unit)) {
            newSize = `${value.distance}${value.unit}`
        } else {
            // unit changed
            const widgetElement = this.querySelector(`div.widget-renderer[data-widgetid="${this.props.widgetId}"]`)
            const panelElement = widgetElement?.querySelector('div.side-collapsable')
            const containerRect = widgetElement?.getBoundingClientRect()
            const panelRect = panelElement?.getBoundingClientRect()

            if (containerRect && panelRect) {
                const direction = config.direction ?? SidebarType.Horizontal
                const { unit } = value
                const originValue = parseFloat(config.size)
                if (utils.isPercentage(config.size) && unit === DistanceUnits.PIXEL) { // change from percentage to pixel
                    if (direction === SidebarType.Horizontal) {
                        newSize = `${Number(originValue * containerRect.width / 100).toFixed(0)}px`
                    } else {
                        newSize = `${Number(originValue * containerRect.height / 100).toFixed(0)}px`
                    }
                } else if (!utils.isPercentage(config.size) && unit === DistanceUnits.PERCENTAGE) { // change from pixel to percentage
                    if (direction === SidebarType.Horizontal) {
                        newSize = `${(originValue * 100 / containerRect.width).toFixed(1)}%`
                    } else {
                        newSize = `${(originValue * 100 / containerRect.height).toFixed(1)}%`
                    }
                }
            }
        }
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.set('size', newSize ?? `${value.distance}${value.unit}`)
        })
    }

    querySelector(selector: string): HTMLElement {
        const appFrame: HTMLIFrameElement = document.querySelector(`iframe[name="${APP_FRAME_NAME_IN_BUILDER}"]`)
        if (appFrame) {
            const appFrameDoc = appFrame.contentDocument || appFrame.contentWindow.document
            return appFrameDoc.querySelector(selector)
        }
        return null
    }

    updateToggleBtn(prop: string, value: any) {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.setIn(['toggleBtn', prop], value)
        })
    }

    updateControllerPos = (e) => {
        this.updateToggleBtn('position', e.target.value)
    }

    updateControllerOffsetX = (value: number) => {
        this.updateToggleBtn('offsetX', value)
    }

    updateControllerOffsetY = (value: number) => {
        this.updateToggleBtn('offsetY', value)
    }

    updateControllerWidth = (value: number) => {
        this.updateToggleBtn('width', value)
    }

    updateControllerHeight = (value: number) => {
        this.updateToggleBtn('height', value)
    }

    updateControllerIconSize = (value: number) => {
        this.updateToggleBtn('iconSize', value)
    }

    updateFirstPanelBg = (bg) => {
        let { config } = this.props
        if (config.firstPanelStyle?.background?.color !== bg.color) {
            const fg = colorUtils.getReadableThemeColor(bg.color, getTheme2())
            config = config.setIn(['firstPanelStyle', 'textColor'], fg)
        }
        config = config.setIn(['firstPanelStyle', 'background'], bg)
        this.props.onSettingChange({
            id: this.props.widgetId,
            config
        })
    }

    updateFirstPanelFg = (bg) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.setIn(['firstPanelStyle', 'textColor'], bg)
        })
    }

    updateSecondPanelBg = (bg) => {
        let { config } = this.props
        if (config.secondPanelStyle?.background?.color !== bg.color) {
            const fg = colorUtils.getReadableThemeColor(bg.color, getTheme2())
            config = config.setIn(['secondPanelStyle', 'textColor'], fg)
        }
        config = config.setIn(['secondPanelStyle', 'background'], bg)
        this.props.onSettingChange({
            id: this.props.widgetId,
            config
        })
    }

    updateSecondPanelFg = (bg) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.setIn(['secondPanelStyle', 'textColor'], bg)
        })
    }

    updateToggleBtnBg = (bg) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config
                .setIn(['toggleBtn', 'color', 'normal', 'bg', 'color'], bg)
                .setIn(['toggleBtn', 'color', 'normal', 'bg', 'useTheme'], false)
        })
    }

    updateToggleBtnHoverBg = (bg) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config
                .setIn(['toggleBtn', 'color', 'hover', 'bg', 'color'], bg)
                .setIn(['toggleBtn', 'color', 'hover', 'bg', 'useTheme'], false)
        })
    }

    updateToggleBtnBorder = (borderStyle) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.setIn(['toggleBtn', 'border'], borderStyle)
        })
    }

    updateToggleBtnIcon = (e) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.setIn(['toggleBtn', 'iconSource'], +e.target.value)
        })
    }

    updateToggleBtnIconColor = (color) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.setIn(['toggleBtn', 'color', 'normal', 'icon', 'color'], color)
        })
    }

    updateDividerStyle = (borderStyle) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.setIn(['divider', 'lineStyle'], borderStyle)
        })
    }

    updateDividerVisible = (e) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.setIn(['divider', 'visible'], e.target.checked)
        })
    }

    updateToggleBtnVisible = (e) => {
        this.props.onSettingChange({
            id: this.props.widgetId,
            config: this.props.config.setIn(['toggleBtn', 'visible'], e.target.checked)
        })
    }

    getStyle() {
        return css`
      .toggle-btn-style {
        background: var(--ref-palette-neutral-300);
        width: 108px;
        height: 30px;
        cursor: pointer;

        &.selected {
          outline: 2px solid var(--sys-color-primary-light);
        }
      }
    `
    }

    useDefaultToggleStyle = () => {
        const { config } = this.props
        if (config.toggleBtn.template !== STYLE_NAMES[0]) {
            const toggleStyle = findToggleBtnStyle(config.direction, config.collapseSide)[STYLE_NAMES[0]]
            let newConfig = this.updateToggleBtnStyles(toggleStyle)
            newConfig = newConfig.setIn(['toggleBtn', 'template'], STYLE_NAMES[0])
            this.props.onSettingChange({
                id: this.props.widgetId,
                config: newConfig
            })
        }
    }

    useRectToggleStyle = () => {
        const { config } = this.props
        if (config.toggleBtn.template !== STYLE_NAMES[1]) {
            const toggleStyle = findToggleBtnStyle(config.direction, config.collapseSide)[STYLE_NAMES[1]]
            let newConfig = this.updateToggleBtnStyles(toggleStyle)
            newConfig = newConfig.setIn(['toggleBtn', 'template'], STYLE_NAMES[1])
            this.props.onSettingChange({
                id: this.props.widgetId,
                config: newConfig
            })
        }
    }

    getDocksideStyle() {
        return css`
      .dock-btn {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 50px;
        height: 30px;
        cursor: pointer;
        background: var(--ref-palette-neutral-300);
        border: none;

        &.selected {
          outline: 2px solid var(--sys-color-primary-light);
        }
        &:hover {
          background: var(--ref-palette-neutral-300);
        }
      }
    `
    }

    render() {
    __setIntl((this.props as any).intl)
        const { config, appMode, formatMessage } = this.props

        const appTheme = getTheme2()
        const toggleBtnTemplate = config.toggleBtn.template || STYLE_NAMES[0]
        const direction = config.direction || SidebarType.Horizontal
        const side = config.collapseSide || CollapseSides.First
        const isHorizontal = direction === SidebarType.Horizontal

        return (
            <div className='hsidebar-layout-setting' css={this.getStyle()}>
                <SettingSection title={formatMessage('panel')} role='group' aria-label={formatMessage('panel')}>
                    {appMode === AppMode.Design && <SettingRow role='group' aria-label={formatMessage('dockSide')} label={formatMessage('dockSide')} flow='wrap'>
                        <div className='d-flex justify-content-between w-100' css={this.getDocksideStyle()}>
                            <Button
                                className={classNames('dock-btn', { selected: isHorizontal && side === CollapseSides.First })}
                                onClick={this.dockHorizontalLeft}
                                aria-label={formatMessage('left')}
                                aria-pressed={isHorizontal && side === CollapseSides.First}
                                icon
                                type='tertiary'
                                disableHoverEffect={true}
                                disableRipple={true}
                            >
                                <Icon icon={iconLeft} width={30} height={18} currentColor={false} autoFlip />
                            </Button>
                            <Button
                                className={classNames('dock-btn', { selected: isHorizontal && side === CollapseSides.Second })}
                                onClick={this.dockHorizontalRight}
                                aria-label={formatMessage('right')}
                                aria-pressed={isHorizontal && side === CollapseSides.Second}
                                icon
                                type='tertiary'
                                disableHoverEffect={true}
                                disableRipple={true}
                            >
                                <Icon icon={iconRight} width={30} height={18} currentColor={false} autoFlip />
                            </Button>
                            <Button
                                className={classNames('dock-btn', { selected: !isHorizontal && side === CollapseSides.First })}
                                onClick={this.dockVerticalTop}
                                aria-label={formatMessage('top')}
                                aria-pressed={!isHorizontal && side === CollapseSides.First}
                                icon
                                type='tertiary'
                                disableHoverEffect={true}
                                disableRipple={true}
                            >
                                <Icon icon={iconTop} width={22} height={20} currentColor={false} />
                            </Button>
                            <Button
                                className={classNames('dock-btn', { selected: !isHorizontal && side === CollapseSides.Second })}
                                onClick={this.dockVerticalBottom}
                                aria-label={formatMessage('bottom')}
                                aria-pressed={!isHorizontal && side === CollapseSides.Second}
                                icon
                                type='tertiary'
                                disableHoverEffect={true}
                                disableRipple={true}
                            >
                                <Icon icon={iconBottom} width={22} height={20} currentColor={false} />
                            </Button>
                        </div>
                    </SettingRow>
                    }
                    <SettingRow label={formatMessage('size')}>
                        <InputUnit aria-label={formatMessage('size')} precision={0} min={0} units={availableUnits} value={uiUtils.stringOfLinearUnit(config.size)} style={inputStyle} onChange={this.updateSize} />
                    </SettingRow>
                    {appMode === AppMode.Design && <SettingRow tag='label' label={formatMessage('overlay')}>
                        <Switch checked={config.overlay} onChange={this.updateOverlay} />
                    </SettingRow>
                    }
                    <SettingRow tag='label' label={formatMessage('resizable')}>
                        <Switch checked={config.resizable} onChange={this.updateResizable} />
                    </SettingRow>
                    {config.resizable && <SettingRow label={__t('minSizePx')}>
                        <NumericInput aria-label={__t('minSizePx')} precision={0} min={0} size='sm' style={inputStyle} value={(config as any).min} onChange={this.updateMinSize} />
                    </SettingRow>}
                    {config.resizable && <SettingRow label={__t('maxSizePx')}>
                        <NumericInput aria-label={__t('maxSizePx')} precision={0} min={0} size='sm' style={inputStyle} value={(config as any).max} onChange={this.updateMaxSize} />
                    </SettingRow>}
                    <SettingRow label={formatMessage('defaultState')}>
                        <Select aria-label={formatMessage('defaultState')} size='sm' value={config.defaultState} onChange={this.updateDefaultState} style={inputStyle}>
                            <option value='1'>{formatMessage('expanded')}</option>
                            <option value='0'>{formatMessage('collapsed')}</option>
                        </Select>
                    </SettingRow>
                    <SettingRow label={__t("sidebarBehavior")} flow='wrap'>
                        <div css={css`width: 100%;`}>
                            <Select
                                aria-label={__t("sidebarBehavior")}
                                size='sm'
                                value={config.controllerWidgetId ? 'controller' : 'table'}
                                onChange={(e) => {
                                    if (e.target.value === 'table') {
                                        this.clearControllerWidgetId()
                                    } else {
                                        // Set a temporary placeholder so the controller UI shows;
                                        // user will pick the real widget from the Scan dropdown
                                        this.props.onSettingChange({
                                            id: this.props.widgetId,
                                            config: this.props.config.set('controllerWidgetId', '__pending__')
                                        })
                                        this.scanForWidgets()
                                    }
                                }}
                                css={css`width: 100%; margin-bottom: 8px;`}
                            >
                                <option value='table'>{__t("attributeTable")}</option>
                                <option value='controller'>{__t("widgetController")}</option>
                            </Select>

                            {!config.controllerWidgetId && (
                                <div css={css`
                                    font-size: 11px;
                                    color: var(--ref-palette-neutral-800);
                                    background: var(--ref-palette-neutral-200);
                                    border-radius: 4px;
                                    padding: 8px;
                                    line-height: 1.5;
                                `}>
                                    <strong>{__t("attributeTableMode")}</strong><br />
                                    {__t("sidebarAutoExpandsWhenAnAttribute")}
                                </div>
                            )}

                            {config.controllerWidgetId && (
                                <div css={css`width: 100%;`}>
                                    <div css={css`
                                        font-size: 11px;
                                        color: var(--ref-palette-neutral-800);
                                        background: var(--ref-palette-neutral-200);
                                        border-radius: 4px;
                                        padding: 8px;
                                        line-height: 1.5;
                                        margin-bottom: 8px;
                                    `}>
                                        <strong>{__t("widgetControllerMode")}</strong><br />
                                        {__t("sidebarAutoExpandsWhenATool")}
                                    </div>
                                    <div css={css`font-size: 12px; margin-bottom: 4px; color: var(--ref-palette-neutral-1000);`}>
                                        {__t("linkedController")}
                                    </div>
                                    <div css={css`display: flex; gap: 4px; margin-bottom: 4px;`}>
                                        <Select
                                            aria-label={__t("widgetController")}
                                            size='sm'
                                            value={config.controllerWidgetId === '__pending__' ? '' : (config.controllerWidgetId || '')}
                                            onChange={this.updateControllerWidgetId}
                                            css={css`flex: 1;`}
                                        >
                                            <option value=''>{__t("selectAWidget")}</option>
                                            {this.state.detectedWidgets.map(w => (
                                                <option key={w.id} value={w.id}>{w.label}</option>
                                            ))}
                                        </Select>
                                        <Button
                                            size='sm'
                                            type='primary'
                                            onClick={this.scanForWidgets}
                                            disabled={this.state.scanning}
                                            css={css`white-space: nowrap;`}
                                        >
                                            {this.state.scanning ? __t("scanning") : __t("scan")}
                                        </Button>
                                    </div>
                                    {config.controllerWidgetId && config.controllerWidgetId !== '__pending__' && (
                                        <div css={css`font-size: 12px; color: var(--ref-palette-neutral-900); display: flex; align-items: center; gap: 4px;`}>
                                            <span css={css`
                                                background: var(--sys-color-primary-light);
                                                border-radius: 3px;
                                                padding: 1px 6px;
                                                font-family: monospace;
                                                font-size: 11px;
                                            `}>{config.controllerWidgetId}</span>
                                            <Button size='sm' type='tertiary' onClick={this.clearControllerWidgetId}>{__t("clear")}</Button>
                                        </div>
                                    )}
                                    {config.controllerWidgetId === '__pending__' && (
                                        <div css={css`font-size: 11px; color: var(--sys-color-warning-dark); margin-bottom: 4px;`}>
                                            {__t("clickScanThenSelectAWidget")}
                                        </div>
                                    )}
                                    <div css={css`font-size: 11px; color: var(--ref-palette-neutral-700); margin-top: 6px; line-height: 1.4;`}>
                                        {__t("click")} <strong>{__t("scan")}</strong> {__t("toPopulateTheDropdownWithAll")}
                                    </div>
                                </div>
                            )}
                        </div>
                    </SettingRow>
                </SettingSection>
                <SettingSection
                    title={
                        <Label className='d-flex'>
                            <div>{formatMessage('toggleBtn')}</div>
                            <div className='ml-auto'>
                                <Switch aria-label={formatMessage('toggleBtn')} checked={config.toggleBtn.visible} onChange={this.updateToggleBtnVisible} />
                            </div>
                        </Label>
                    }
                >
                    <Collapse isOpen={config.toggleBtn.visible}>
                        <SettingRow aria-label={formatMessage('style')} label={formatMessage('style')} flow='wrap'>
                            <div className='d-flex w-100 justify-content-between'>
                                <Button
                                    className={classNames('border-0 toggle-btn-style d-flex justify-content-center align-items-center', {
                                        selected: toggleBtnTemplate === STYLE_NAMES[0]
                                    })}
                                    type='tertiary'
                                    disableHoverEffect={true}
                                    disableRipple={true}
                                    aria-label={formatMessage('rounded')}
                                    aria-pressed={toggleBtnTemplate === STYLE_NAMES[0]}
                                    onClick={this.useDefaultToggleStyle}
                                >
                                    <div
                                        css={css`
                      width: 60px;
                      height: 15px;
                      background: var(--ref-palette-neutral-700);
                      border-radius: 100px 100px 0 0;
                    `}
                                        className='d-flex justify-content-center align-items-center'
                                    >
                                    </div>
                                </Button>
                                <Button
                                    className={classNames('border-0 toggle-btn-style d-flex justify-content-center align-items-center ml-1', {
                                        selected: toggleBtnTemplate === STYLE_NAMES[1]
                                    })}
                                    type='tertiary'
                                    disableHoverEffect={true}
                                    disableRipple={true}
                                    aria-label={formatMessage('square')}
                                    aria-pressed={toggleBtnTemplate === STYLE_NAMES[1]}
                                    onClick={this.useRectToggleStyle}
                                >
                                    <div
                                        css={css`
                      width: 40px;
                      height: 15px;
                      background: var(--ref-palette-neutral-700);
                      border-radius: 4px 4px 0 0;
                    `}
                                        className='toggle-btn d-flex justify-content-center align-items-center'
                                    >
                                    </div>
                                </Button>
                            </div>
                        </SettingRow>
                        <SettingRow label={formatMessage('icon')} flow='wrap'>
                            <div className='d-flex justify-content-between align-items-center'>
                                <ThemeColorPicker
                                    title={formatMessage('iconBackground')}
                                    aria-label={formatMessage('iconBackground')}
                                    specificTheme={appTheme}
                                    onChange={this.updateToggleBtnIconColor}
                                    value={config.toggleBtn.color?.normal?.icon?.color ?? appTheme.ref.palette.black}
                                />
                                <Select aria-label={formatMessage('type')} size='sm' css={css`width: 30%`} value={config.toggleBtn.iconSource ?? 0} onChange={this.updateToggleBtnIcon}>
                                    <option value='0'><DownOutlined size='s' /></option>
                                    <option value='1'><DownDoubleOutlined size='s' /></option>
                                    <option value='2'><DownFilled size='s' /></option>
                                </Select>
                                <NumericInput
                                    aria-label={formatMessage('iconSize')}
                                    size='sm'
                                    min={8}
                                    max={100}
                                    precision={0}
                                    css={css`width: 40%`}
                                    value={config.toggleBtn.iconSize}
                                    onChange={this.updateControllerIconSize}
                                />
                            </div>
                        </SettingRow>
                        <SettingRow role='group' aria-label={formatMessage('background')} label={formatMessage('background')} flow='wrap'>
                            <div className='w-100'>
                                <div className='d-flex align-items-center justify-content-between mt-1'>
                                    <span className='title3 hint-default'>{formatMessage('default')}</span>
                                    <ThemeColorPicker
                                        title={formatMessage('background')}
                                        aria-label={formatMessage('default')}
                                        specificTheme={appTheme}
                                        onChange={this.updateToggleBtnBg}
                                        value={config.toggleBtn.color?.normal?.bg?.color ?? appTheme.ref.palette.neutral[200]}
                                    />
                                </div>
                                <div className='d-flex align-items-center justify-content-between mt-2'>
                                    <span className='title3 hint-default'>{formatMessage('hover')}</span>
                                    <ThemeColorPicker
                                        title={formatMessage('background')}
                                        aria-label={formatMessage('hover')}
                                        specificTheme={appTheme}
                                        onChange={this.updateToggleBtnHoverBg}
                                        value={config.toggleBtn.color?.hover?.bg?.color ?? appTheme.ref.palette.neutral[200]}
                                    />
                                </div>
                            </div>
                        </SettingRow>
                        <SettingRow role='group' aria-label={formatMessage('border')} label={formatMessage('border')} flow='wrap'>
                            <BorderSetting singleMode value={config.toggleBtn.border} onChange={this.updateToggleBtnBorder} />
                        </SettingRow>
                        <SettingRow label={formatMessage('width')}>
                            <NumericInput aria-label={formatMessage('width')} precision={0} min={0} size='sm' style={inputStyle} value={config.toggleBtn.width} onChange={this.updateControllerWidth} />
                        </SettingRow>
                        <SettingRow label={formatMessage('height')}>
                            <NumericInput aria-label={formatMessage('height')} precision={0} min={0} size='sm' style={inputStyle} value={config.toggleBtn.height} onChange={this.updateControllerHeight} />
                        </SettingRow>
                        <SettingRow label={formatMessage('position')}>
                            <Select aria-label={formatMessage('position')} size='sm' value={config.toggleBtn.position} onChange={this.updateControllerPos} style={inputStyle}>
                                <option value='START'>{isHorizontal ? formatMessage('T') : formatMessage('L')}</option>
                                <option value='CENTER'>{formatMessage('center')}</option>
                                <option value='END'>{isHorizontal ? formatMessage('B') : formatMessage('R')}</option>
                            </Select>
                        </SettingRow>
                        <SettingRow label={formatMessage('offsetX')}>
                            <NumericInput aria-label={formatMessage('offsetX')} precision={0} size='sm' style={inputStyle} value={config.toggleBtn.offsetX} onChange={this.updateControllerOffsetX} />
                        </SettingRow>
                        <SettingRow label={formatMessage('offsetY')}>
                            <NumericInput aria-label={formatMessage('offsetY')} precision={0} size='sm' style={inputStyle} value={config.toggleBtn.offsetY} onChange={this.updateControllerOffsetY} />
                        </SettingRow>
                        <SettingRow flow='wrap' label={formatMessage('collapseTooltip')}>
                            <TextInput
                                size='sm'
                                aria-label={formatMessage('collapseTooltip')}
                                className='w-100'
                                placeholder={formatMessage('collapse')}
                                defaultValue={config.collapseTooltip || ''}
                                onAcceptValue={this.updateCollapseTooltip}
                            />
                        </SettingRow>
                        <SettingRow flow='wrap' label={formatMessage('expandTooltip')}>
                            <TextInput
                                size='sm'
                                aria-label={formatMessage('expandTooltip')}
                                className='w-100'
                                placeholder={formatMessage('expand')}
                                defaultValue={config.expandTooltip || ''}
                                onAcceptValue={this.updateExpandTooltip}
                            />
                        </SettingRow>
                    </Collapse>
                </SettingSection>
                <SettingSection
                    title={
                        <Label className='d-flex'>
                            <div>{formatMessage('divider')}</div>
                            <div className='ml-auto'>
                                <Switch aria-label={formatMessage('divider')} checked={config.divider.visible} onChange={this.updateDividerVisible} />
                            </div>
                        </Label>
                    }
                >
                    <Collapse isOpen={config.divider.visible}>
                        <SettingRow role='group' aria-label={formatMessage('style')} label={formatMessage('style')} flow='wrap'>
                            <BorderSetting singleMode value={config.divider.lineStyle} onChange={this.updateDividerStyle} />
                        </SettingRow>
                    </Collapse>
                </SettingSection>
                <SettingSection title={isHorizontal ? formatMessage('leftPanel') : formatMessage('topPanel')}>
                    <SettingRow role='group' aria-label={isHorizontal ? formatMessage('leftPanel') : formatMessage('topPanel')}>
                        <BackgroundSetting
                            background={config.firstPanelStyle?.background}
                            onChange={this.updateFirstPanelBg}
                            hasForeground
                            foreground={config.firstPanelStyle?.textColor}
                            onForegroundChange={this.updateFirstPanelFg}
                        />
                    </SettingRow>
                </SettingSection>
                <SettingSection title={isHorizontal ? formatMessage('rightPanel') : formatMessage('bottomPanel')}>
                    <SettingRow role='group' aria-label={isHorizontal ? formatMessage('rightPanel') : formatMessage('bottomPanel')}>
                        <BackgroundSetting
                            background={config.secondPanelStyle?.background}
                            onChange={this.updateSecondPanelBg}
                            hasForeground
                            foreground={config.secondPanelStyle?.textColor}
                            onForegroundChange={this.updateSecondPanelFg}
                        />
                    </SettingRow>
                </SettingSection>
                <SettingSection title={__t("behavior")} role='group' aria-label={__t("behavior")}>
                    <SettingRow tag='label' label={__t("autoExpandOnTableOpen")}>
                        <Switch
                            aria-label={__t("autoExpandOnTableOpen")}
                            checked={config.autoExpand?.onTable ?? true}
                            onChange={this.updateAutoExpandOnTable}
                        />
                    </SettingRow>
                    <SettingRow tag='label' label={__t("autoExpandOnControllerOpen")}>
                        <Switch
                            aria-label={__t("autoExpandOnControllerOpen")}
                            checked={config.autoExpand?.onController ?? true}
                            onChange={this.updateAutoExpandOnController}
                        />
                    </SettingRow>
                    <SettingRow tag='label' label={__t("respectReducedMotion")}>
                        <Switch
                            aria-label={__t("respectReducedMotion")}
                            checked={config.respectReducedMotion ?? true}
                            onChange={this.updateRespectReducedMotion}
                        />
                    </SettingRow>

                    <SettingRow tag='label' label={__t("keyboardShortcut")}>
                        <Switch
                            aria-label={__t("keyboardShortcut")}
                            checked={config.keyboard?.enabled ?? false}
                            onChange={this.updateKeyboardEnabled}
                        />
                    </SettingRow>
                    <Collapse isOpen={config.keyboard?.enabled ?? false}>
                        <SettingRow label={__t("key")}>
                            <TextInput
                                aria-label={__t("shortcutKey")}
                                size='sm'
                                style={inputStyle}
                                value={config.keyboard?.key ?? 'b'}
                                onChange={(e) => { this.updateKeyboardKey(e.target.value) }}
                            />
                        </SettingRow>
                        <SettingRow tag='label' label={__t("ctrlCmd")}>
                            <Switch aria-label={__t("ctrlOrCmd")} checked={config.keyboard?.ctrl ?? true} onChange={this.updateKeyboardCtrl} />
                        </SettingRow>
                        <SettingRow tag='label' label={__t("altOption")}>
                            <Switch aria-label={__t("altOrOption")} checked={config.keyboard?.alt ?? false} onChange={this.updateKeyboardAlt} />
                        </SettingRow>
                        <SettingRow tag='label' label={__t("shift")}>
                            <Switch aria-label={__t("shift")} checked={config.keyboard?.shift ?? false} onChange={this.updateKeyboardShift} />
                        </SettingRow>
                    </Collapse>

                    <SettingRow tag='label' label={__t("collapseOnSmallScreens")}>
                        <Switch
                            aria-label={__t("collapseOnSmallScreens")}
                            checked={config.responsive?.enabled ?? false}
                            onChange={this.updateResponsiveEnabled}
                        />
                    </SettingRow>
                    <Collapse isOpen={config.responsive?.enabled ?? false}>
                        <SettingRow label={__t("breakpointPx")}>
                            <NumericInput
                                aria-label={__t("breakpointInPixels")}
                                precision={0}
                                min={0}
                                size='sm'
                                style={inputStyle}
                                value={config.responsive?.breakpoint ?? 768}
                                onChange={this.updateResponsiveBreakpoint}
                            />
                        </SettingRow>
                    </Collapse>

                    <SettingRow tag='label' label={__t("widenForToolsAndTables")}>
                        <Switch
                            aria-label={__t("widenForToolsAndTables")}
                            checked={config.autoResize?.enabled ?? false}
                            onChange={this.updateAutoResizeEnabled}
                        />
                    </SettingRow>
                    <Collapse isOpen={config.autoResize?.enabled ?? false}>
                        <SettingRow label={__t("expandedSize")}>
                            <InputUnit
                                aria-label={__t("expandedSize")}
                                precision={0}
                                min={0}
                                units={availableUnits}
                                value={uiUtils.stringOfLinearUnit(__tc(config.autoResize?.expandedSize, "_600px"))}
                                style={inputStyle}
                                onChange={this.updateAutoResizeSize}
                            />
                        </SettingRow>
                    </Collapse>

                    <SettingRow tag='label' label={__t("peekOnHover")}>
                        <Switch
                            aria-label={__t("peekOnHover")}
                            checked={config.peek?.enabled ?? false}
                            onChange={this.updatePeekEnabled}
                        />
                    </SettingRow>
                    <Collapse isOpen={config.peek?.enabled ?? false}>
                        <SettingRow label={__t("hoverDelayMs")}>
                            <NumericInput
                                aria-label={__t("hoverDelayInMilliseconds")}
                                precision={0}
                                min={0}
                                step={50}
                                size='sm'
                                style={inputStyle}
                                value={config.peek?.delay ?? 250}
                                onChange={this.updatePeekDelay}
                            />
                        </SettingRow>
                    </Collapse>

                    <SettingRow tag='label' label={__t("updateBadgeOnToggle")}>
                        <Switch
                            aria-label={__t("updateBadgeOnToggle")}
                            checked={config.badge?.enabled ?? false}
                            onChange={this.updateBadgeEnabled}
                        />
                    </SettingRow>

                    <SettingRow tag='label' label={__t("panelHeaderPinAndClose")}>
                        <Switch
                            aria-label={__t("panelHeaderWithPinAndClose")}
                            checked={config.panelHeader?.enabled ?? false}
                            onChange={this.updatePanelHeaderEnabled}
                        />
                    </SettingRow>

                    <SettingRow tag='label' label={__t("publishExpandCollapseMessage")}>
                        <Switch
                            aria-label={__t("publishExpandAndCollapseMessage")}
                            checked={config.publishToggle?.enabled ?? false}
                            onChange={this.updatePublishToggleEnabled}
                        />
                    </SettingRow>

                    <SettingRow tag='label' label={__t("rememberStateInUrl")}>
                        <Switch
                            aria-label={__t("rememberStateInUrl")}
                            checked={config.deepLink?.enabled ?? false}
                            onChange={this.updateDeepLinkEnabled}
                        />
                    </SettingRow>
                </SettingSection>
            </div>
        )
    }
}

function mapStateToProps(state: IMState) {
    return {
        appMode: state.appStateInBuilder.appRuntimeInfo.appMode
    }
}

export default ReactRedux.connect(mapStateToProps)(Setting)